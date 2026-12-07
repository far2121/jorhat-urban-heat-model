import { MODEL_FACTS } from '../config'

export default function DataFacts({ metadata }) {
  const res = metadata?.resolution?.[0]
  return (
    <section className="facts">
      <h2>About the data</h2>
      <dl>
        <div><dt>Study area</dt><dd>Jorhat, Assam</dd></div>
        <div><dt>Grid resolution</dt><dd>{res ? `${Math.round(res)} metres` : 'Loading…'}</dd></div>
        <div><dt>Satellite source</dt><dd>{MODEL_FACTS.source}</dd></div>
        <div><dt>Observation period</dt><dd>{MODEL_FACTS.period}</dd></div>
        <div><dt>Quantity</dt><dd>{MODEL_FACTS.target}</dd></div>
      </dl>
      <p className="facts-hint">
        Drag to pan, scroll to zoom, right-drag or Ctrl-drag to rotate and tilt. The study area is a
        provisional project boundary, not an official planning boundary.
      </p>
    </section>
  )
}
