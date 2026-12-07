import { useCallback, useRef, useState } from 'react'
import CesiumMap from '../CesiumMap'
import Legend from './Legend'
import MapControls from './MapControls'

export default function MapPanel({ mapRef, studyArea, heat, onPick }) {
  const cursorRef = useRef(null)
  const creditRef = useRef(null)
  const [view, setView] = useState({ heading: 0, tilted: true })

  const handleView = useCallback((next) => {
    setView((prev) => (prev.heading === next.heading && prev.tilted === next.tilted ? prev : next))
  }, [])

  return (
    <section className="map-panel" aria-label="3D map of Jorhat">
      <div className="map-label">Jorhat, Assam, India</div>
      <CesiumMap
        ref={mapRef}
        studyArea={studyArea}
        point={heat.point}
        status={heat.status}
        value={heat.value}
        onPick={onPick}
        onViewChange={handleView}
        cursorRef={cursorRef}
        creditRef={creditRef}
      />
      <MapControls map={mapRef} heading={view.heading} tilted={view.tilted} />
      <Legend />
      <div className="map-footer">
        <span ref={cursorRef} className="cursor-readout">Move the pointer over the map</span>
        <span className="map-credits" ref={creditRef} />
      </div>
    </section>
  )
}
