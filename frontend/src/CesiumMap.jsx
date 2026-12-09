import { useEffect, useImperativeHandle, useRef } from 'react'
import {
  BoundingSphere,
  Cartesian2,
  Cartesian3,
  Cartographic,
  Color,
  Credit,
  HeadingPitchRange,
  ImageryLayer,
  Math as CesiumMath,
  Matrix4,
  OpenStreetMapImageryProvider,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  Viewer,
  Rectangle,
  SingleTileImageryProvider,
} from 'cesium'

import 'cesium/Build/Cesium/Widgets/widgets.css'
import {
  API_BASE,
  FALLBACK_CENTER,
  HOME_VIEW,
  TOP_DOWN_PITCH_DEG,
} from './config'
import { heatColor } from './utils/heatScale'


const MIN_RANGE = 250
const MAX_RANGE = 120000
const OUTLINE_COLOR = Color.fromCssColorString('#153429')

const isAlive = (viewer) => viewer && !viewer.isDestroyed()

/**
 * Cesium 3D map.
 *
 * Why the base layer is set this way: since Cesium 1.107 the Viewer no longer
 * accepts an `imageryProvider` option. It is silently ignored, which leaves the
 * globe with no imagery (a blank blue sphere). The supported option is
 * `baseLayer`, an ImageryLayer. OpenStreetMap needs no Cesium Ion token.
 *
 * Props:
 *  - ref: imperative controls (zoomIn, zoomOut, goHome, resetNorth, toggleTilt, flyToPoint)
 *  - studyArea: { ring: [[lon, lat], ...], center } outline of the prediction raster
 *  - point / status / value: the selected location and its query state (drives the marker)
 *  - onPick({lon, lat}): called when the user clicks the globe
 *  - onViewChange({heading, tilted}): camera heading (degrees) and tilt state
 *  - cursorRef / creditRef: DOM nodes for the live cursor readout and data credits
 */
export default function CesiumMap({
  ref, studyArea, point, status, value, onPick, onViewChange, cursorRef, creditRef,
}) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const markerRef = useRef(null)
  const callbacks = useRef({})
  const homeCenter = useRef(FALLBACK_CENTER)

  useEffect(() => {
    callbacks.current = { onPick, onViewChange }
    homeCenter.current = studyArea?.center ?? FALLBACK_CENTER
  })

  // Create the viewer once.
  useEffect(() => {
    const viewer = new Viewer(containerRef.current, {
      baseLayer: new ImageryLayer(
        new OpenStreetMapImageryProvider({
          url: 'https://tile.openstreetmap.org/',
          // OSM's tile policy requires visible attribution (showOnScreen = true).
          credit: new Credit(
            '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
            true,
          ),
        }),
      ),
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      animation: false,
      timeline: false,
      fullscreenButton: false,
      selectionIndicator: false,
      infoBox: false,
      creditContainer: creditRef?.current ?? undefined,
      requestRenderMode: true,
      maximumRenderTimeChange: Infinity,
    })
    viewerRef.current = viewer

    const { scene, camera } = viewer
    scene.globe.baseColor = Color.fromCssColorString('#cfd8d3')
    scene.globe.depthTestAgainstTerrain = false
    const controller = scene.screenSpaceCameraController
    controller.minimumZoomDistance = 120
    controller.maximumZoomDistance = MAX_RANGE
    controller.enableCollisionDetection = true

    // Start at Jorhat, tilted for a 3D feel.
    const c = homeCenter.current
    camera.lookAt(
      Cartesian3.fromDegrees(c.lon, c.lat, 0),
      new HeadingPitchRange(HOME_VIEW.heading, CesiumMath.toRadians(HOME_VIEW.pitchDeg), HOME_VIEW.range),
    )
    camera.lookAtTransform(Matrix4.IDENTITY) // release the lookAt lock

    const lonLatAt = (windowPos) => {
      const cart = camera.pickEllipsoid(windowPos, scene.globe.ellipsoid)
      if (!cart) return null
      const g = Cartographic.fromCartesian(cart)
      return { lon: CesiumMath.toDegrees(g.longitude), lat: CesiumMath.toDegrees(g.latitude) }
    }

    const handler = new ScreenSpaceEventHandler(scene.canvas)
    handler.setInputAction(({ position }) => {
      const p = lonLatAt(position)
      if (p) callbacks.current.onPick?.(p)
    }, ScreenSpaceEventType.LEFT_CLICK)
    handler.setInputAction(({ endPosition }) => {
      if (!cursorRef?.current) return
      const p = lonLatAt(endPosition)
      cursorRef.current.textContent = p
        ? `${p.lat.toFixed(4)}° N, ${p.lon.toFixed(4)}° E`
        : ''
    }, ScreenSpaceEventType.MOUSE_MOVE)

    const reportView = () => {
      callbacks.current.onViewChange?.({
        heading: Math.round(CesiumMath.toDegrees(camera.heading)),
        tilted: CesiumMath.toDegrees(camera.pitch) > -80,
      })
    }
    camera.percentageChanged = 0.005
    camera.changed.addEventListener(reportView)
    reportView()

    return () => {
      camera.changed.removeEventListener(reportView)
      handler.destroy()
      markerRef.current = null
      viewer.destroy()
      viewerRef.current = null
    }
  }, [creditRef, cursorRef])

  // Study-area outline.
  useEffect(() => {
    const viewer = viewerRef.current
    if (!isAlive(viewer) || !studyArea) return undefined
    const flat = studyArea.ring.flat()
    const entity = viewer.entities.add({
      name: 'Study area',
      polygon: { hierarchy: Cartesian3.fromDegreesArray(flat), material: OUTLINE_COLOR.withAlpha(0.07) },
      polyline: { positions: Cartesian3.fromDegreesArray(flat), width: 2.5, material: OUTLINE_COLOR },
    })
    viewer.scene.requestRender()
    return () => { if (isAlive(viewer)) viewer.entities.remove(entity) }
  }, [studyArea])
  // ML-predicted heat raster overlay.
useEffect(() => {
  const viewer = viewerRef.current

  if (!isAlive(viewer) || !studyArea?.ring?.length) return undefined

  let cancelled = false
  let heatLayer = null

  const loadHeatLayer = async () => {
    try {
      const coordinates = studyArea.ring

      const longitudes = coordinates.map(([lon]) => lon)
      const latitudes = coordinates.map(([, lat]) => lat)

      const west = Math.min(...longitudes)
      const east = Math.max(...longitudes)
      const south = Math.min(...latitudes)
      const north = Math.max(...latitudes)

      const rectangle = Rectangle.fromDegrees(
        west,
        south,
        east,
        north,
      )

      const provider = await SingleTileImageryProvider.fromUrl(
        `${API_BASE}/api/heat/image`,
        { rectangle },
      )

      if (cancelled || !isAlive(viewer)) return

      heatLayer = viewer.imageryLayers.add(
        new ImageryLayer(provider),
      )

      heatLayer.alpha = 0.75

      viewer.scene.requestRender()
    } catch (error) {
      console.error('Failed to load heat raster overlay:', error)
    }
  }

  loadHeatLayer()

  return () => {
    cancelled = true

    if (heatLayer && isAlive(viewer)) {
      viewer.imageryLayers.remove(heatLayer, true)
    }
  }
}, [studyArea])

  // Selected-location marker. Its colour shows the returned temperature on the legend scale.
  useEffect(() => {
    const viewer = viewerRef.current
    if (!isAlive(viewer)) return
    if (!point) {
      if (markerRef.current) viewer.entities.remove(markerRef.current)
      markerRef.current = null
      viewer.scene.requestRender()
      return
    }
    const fill =
      status === 'success' ? heatColor(value)
        : status === 'error' ? '#6b7280'
          : '#ffffff'
    if (!markerRef.current) {
      markerRef.current = viewer.entities.add({ position: Cartesian3.fromDegrees(point.lon, point.lat) })
    }
    markerRef.current.position = Cartesian3.fromDegrees(point.lon, point.lat)
    markerRef.current.point = {
      pixelSize: 16,
      color: Color.fromCssColorString(fill),
      outlineColor: status === 'error' ? Color.fromCssColorString('#b8322a') : OUTLINE_COLOR,
      outlineWidth: 3,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    }
    viewer.scene.requestRender()
  }, [point, status, value])

  // Imperative controls for the on-map buttons.
  useImperativeHandle(ref, () => {
    const reframe = ({ heading, pitch, rangeFactor = 1, duration = 0.6 }) => {
      const viewer = viewerRef.current
      if (!isAlive(viewer)) return
      const { camera, scene } = viewer
      const mid = new Cartesian2(scene.canvas.clientWidth / 2, scene.canvas.clientHeight / 2)
      const target = camera.pickEllipsoid(mid, scene.globe.ellipsoid)
      if (!target) return
      const range = Cartesian3.distance(camera.positionWC, target)
      camera.flyToBoundingSphere(new BoundingSphere(target, 1), {
        duration,
        offset: new HeadingPitchRange(
          heading ?? camera.heading,
          pitch ?? camera.pitch,
          Math.min(MAX_RANGE, Math.max(MIN_RANGE, range * rangeFactor)),
        ),
      })
    }
    return {
      zoomIn: () => reframe({ rangeFactor: 0.5 }),
      zoomOut: () => reframe({ rangeFactor: 2 }),
      resetNorth: () => reframe({ heading: 0 }),
      toggleTilt: () => {
        const viewer = viewerRef.current
        if (!isAlive(viewer)) return
        const flat = CesiumMath.toDegrees(viewer.camera.pitch) <= -80
        reframe({
          pitch: CesiumMath.toRadians(flat ? HOME_VIEW.pitchDeg : TOP_DOWN_PITCH_DEG),
        })
      },
      goHome: () => {
        const viewer = viewerRef.current
        if (!isAlive(viewer)) return
        const c = homeCenter.current
        viewer.camera.flyToBoundingSphere(
          new BoundingSphere(Cartesian3.fromDegrees(c.lon, c.lat, 0), 1),
          {
            duration: 1.5,
            offset: new HeadingPitchRange(
              HOME_VIEW.heading, CesiumMath.toRadians(HOME_VIEW.pitchDeg), HOME_VIEW.range),
          },
        )
      },
      flyToPoint: (lon, lat) => {
        const viewer = viewerRef.current
        if (!isAlive(viewer)) return
        viewer.camera.flyToBoundingSphere(
          new BoundingSphere(Cartesian3.fromDegrees(lon, lat, 0), 1),
          { duration: 1.2, offset: new HeadingPitchRange(0, CesiumMath.toRadians(-60), 4000) },
        )
      },
    }
  }, [])

  return <div ref={containerRef} className="cesium-container" />
}
