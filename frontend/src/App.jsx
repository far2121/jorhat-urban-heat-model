
import CesiumMap from './CesiumMap'
import './App.css'

function App() {
  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">J</span>
          <div>
            <h1>JORHAT</h1>
            <p>URBAN HEAT INTELLIGENCE</p>
          </div>
        </div>

        <div className="header-status">
          <span className="status-dot"></span>
          SYSTEM ONLINE
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar">
          <p className="eyebrow">PROJECT OVERVIEW</p>
          <h2>Urban Heat Explorer</h2>
          <p className="description">
            Explore estimated land surface temperatures
            across the Jorhat study area.
          </p>

          <div className="info-card">
            <span>STUDY AREA</span>
            <strong>Jorhat, Assam</strong>
          </div>

          <div className="info-card">
            <span>MODEL RESOLUTION</span>
            <strong>100 metres</strong>
          </div>

          <div className="info-card">
            <span>DATA SOURCE</span>
            <strong>Landsat 8 / 9</strong>
          </div>

          <div className="map-instruction">
            <span>01 / EXPLORE</span>
            <p>Navigate the globe to explore the study area.</p>
          </div>
        </aside>

        <section className="map-panel">
          <div className="map-label">JORHAT · ASSAM · INDIA</div>
          <CesiumMap />
          <div className="map-footer">
            <span>3D GEOSPATIAL VIEW</span>
            <span>WGS 84</span>
          </div>
        </section>
      </section>
    </main>
  )
}

export default App
