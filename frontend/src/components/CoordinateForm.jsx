import { useState } from 'react'

export default function CoordinateForm({ point, center, disabled, loading, onSubmit }) {
  const [lon, setLon] = useState('')
  const [lat, setLat] = useState('')

  // Keep the fields in sync with a location chosen on the map.
  const [syncedPoint, setSyncedPoint] = useState(null)
  if (point && point !== syncedPoint) {
    setSyncedPoint(point)
    setLon(point.lon.toFixed(5))
    setLat(point.lat.toFixed(5))
  }

  const submit = (event) => {
    event.preventDefault()
    onSubmit(parseFloat(lon), parseFloat(lat))
  }
  const useCenter = () => {
    if (center) onSubmit(Number(center.lon.toFixed(5)), Number(center.lat.toFixed(5)))
  }

  return (
    <form className="coord-form" onSubmit={submit} noValidate>
      <h2>Look up coordinates</h2>
      <div className="coord-fields">
        <label>
          Longitude
          <input type="number" inputMode="decimal" step="any" value={lon} placeholder="94.23"
            onChange={(e) => setLon(e.target.value)} required />
        </label>
        <label>
          Latitude
          <input type="number" inputMode="decimal" step="any" value={lat} placeholder="26.75"
            onChange={(e) => setLat(e.target.value)} required />
        </label>
      </div>
      <div className="coord-actions">
        <button type="submit" className="primary" disabled={disabled || loading || lon === '' || lat === ''}>
          {loading ? 'Reading…' : 'Get temperature'}
        </button>
        <button type="button" className="link-button" onClick={useCenter} disabled={!center || disabled}>
          Use study area centre
        </button>
      </div>
    </form>
  )
}
