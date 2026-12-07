import { LEGEND, MODEL_FACTS } from '../config'
import { formatLat, formatLon } from '../utils/geo'
import { heatColor, rampGradientCss, scaleFraction } from '../utils/heatScale'

export default function Readout({ status, point, value, error, onRetry, onClear }) {
  return (
    <section className="readout" aria-live="polite" aria-busy={status === 'loading'}>
      <h2>Selected location</h2>

      {status === 'idle' && (
        <p className="readout-hint">
          Click the map inside the outlined study area, or enter coordinates below, to read the
          estimated surface temperature.
        </p>
      )}

      {status === 'loading' && (
        <div className="readout-loading">
          <span className="spinner" aria-hidden="true" />
          Reading prediction at {point.lat.toFixed(4)}°, {point.lon.toFixed(4)}°
        </div>
      )}

      {status === 'error' && (
        <div className="readout-error" role="alert">
          <strong>{error.title}</strong>
          <p>{error.message}</p>
          <div className="readout-actions">
            {point && <button type="button" className="link-button" onClick={onRetry}>Try again</button>}
            <button type="button" className="link-button" onClick={onClear}>Clear</button>
          </div>
        </div>
      )}

      {status === 'success' && (
        <>
          <p className="temp">
            <span style={{ color: heatColor(value) }} className="temp-swatch" aria-hidden="true" />
            {value.toFixed(2)}<span className="temp-unit">°C</span>
          </p>
          <div className="scalebar" aria-hidden="true">
            <div className="scalebar-track" style={{ background: rampGradientCss() }} />
            <span className="scalebar-pin" style={{ left: `${scaleFraction(value) * 100}%` }} />
            <div className="scalebar-labels"><span>{LEGEND.min}°</span><span>{LEGEND.max}°</span></div>
          </div>
          <dl className="readout-meta">
            <div><dt>Latitude</dt><dd>{formatLat(point.lat)}</dd></div>
            <div><dt>Longitude</dt><dd>{formatLon(point.lon)}</dd></div>
          </dl>
          <p className="readout-note">
            Model estimate for the 100 m grid cell at this point: land surface temperature (not air
            temperature), median of {MODEL_FACTS.period} imagery. Mean absolute error on
            held-out areas was {MODEL_FACTS.maeC.toFixed(1)} °C.
          </p>
          <button type="button" className="link-button" onClick={onClear}>Clear selection</button>
        </>
      )}
    </section>
  )
}
