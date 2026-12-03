
import { useEffect, useRef } from 'react'
import {
  Viewer,
  OpenStreetMapImageryProvider,
  Cartesian3,
  Ion
} from 'cesium'

import 'cesium/Build/Cesium/Widgets/widgets.css'

export default function CesiumMap() {
  const containerRef = useRef(null)

  useEffect(() => {
    const viewer = new Viewer(containerRef.current, {
      imageryProvider: new OpenStreetMapImageryProvider({
        url: 'https://tile.openstreetmap.org/'
      }),
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      animation: false,
      timeline: false,
      fullscreenButton: false
    })

    viewer.camera.flyTo({
      destination: Cartesian3.fromDegrees(
        94.25,
        26.75,
        18000
      )
    })

    return () => viewer.destroy()
  }, [])

  return <div ref={containerRef} className="cesium-container" />
}
