import { useRef } from 'react'
import './App.css'
import CoordinateForm from './components/CoordinateForm'
import DataFacts from './components/DataFacts'
import Header from './components/Header'
import MapPanel from './components/MapPanel'
import Readout from './components/Readout'
import { useBackend } from './hooks/useBackend'
import { useHeatQuery } from './hooks/useHeatQuery'

function App() {
  const mapRef = useRef(null)
  const backend = useBackend()
  const heat = useHeatQuery(backend.retry)

  const handlePick = ({ lon, lat }) => heat.query(lon, lat)
  const handleSubmit = (lon, lat) => {
    heat.query(lon, lat)
    if (Number.isFinite(lon) && Number.isFinite(lat)) mapRef.current?.flyToPoint(lon, lat)
  }

  return (
    <main className="app">
      <Header status={backend.status} onRetry={backend.retry} />

      <section className="workspace">
        <aside className="sidebar">
          <div className="intro">
            <h2 className="title">Urban Heat Explorer</h2>
            <p className="description">
              Explore estimated land surface temperatures across the Jorhat study area.
            </p>
          </div>

          <Readout
            status={heat.status}
            point={heat.point}
            value={heat.value}
            error={heat.error}
            onRetry={() => heat.point && heat.query(heat.point.lon, heat.point.lat)}
            onClear={heat.clear}
          />

          <CoordinateForm
            point={heat.point}
            center={backend.studyArea?.center}
            disabled={backend.status === 'checking'}
            loading={heat.status === 'loading'}
            onSubmit={handleSubmit}
          />

          <DataFacts metadata={backend.metadata} />
        </aside>

        <MapPanel
          mapRef={mapRef}
          studyArea={backend.studyArea}
          heat={heat}
          onPick={handlePick}
        />
      </section>
    </main>
  )
}

export default App
