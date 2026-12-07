import { LEGEND } from '../config'
import { legendTicks, rampGradientCss } from '../utils/heatScale'

export default function Legend() {
  const ticks = legendTicks()
  return (
    <section className="legend" aria-label="Map legend">
      <h3>Estimated land surface temperature</h3>
      <div className="legend-ramp" style={{ background: rampGradientCss() }} role="img"
        aria-label={`Colour scale from ${LEGEND.min} to ${LEGEND.max} degrees Celsius`} />
      <ol className="legend-ticks">
        {ticks.map((t) => (
          <li key={t}>{t}{t === LEGEND.min ? '°C' : ''}</li>
        ))}
      </ol>
      <p className="legend-note">The selected-location marker is coloured on this scale.</p>
      <div className="legend-key">
        <span className="legend-outline" aria-hidden="true" />
        Study area with predictions
      </div>
    </section>
  )
}
