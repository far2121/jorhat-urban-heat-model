// Central configuration for the Jorhat Urban Heat frontend.

// In development, Vite proxies /api to the FastAPI backend (see vite.config.js),
// so the default is a same-origin relative URL. Set VITE_API_BASE to override.
export const API_BASE = import.meta.env.VITE_API_BASE ?? ''

// Fallback camera focus (study-area centre) used until raster metadata loads.
export const FALLBACK_CENTER = { lon: 94.23, lat: 26.75 }

// Default camera: looking north-ish at the study area from a tilted angle.
export const HOME_VIEW = { heading: 0, pitchDeg: -55, range: 26000 }
export const TOP_DOWN_PITCH_DEG = -90

// Display scale for the legend and the marker colour (degrees Celsius).
// Chosen to bracket the range of values in heat_predictions.tif (about 27.4 to 33.5).
// This only controls colouring; it never alters a returned value.
export const LEGEND = { min: 27, max: 34, step: 1 }

// Heat colour ramp, from cool to hot.
export const HEAT_RAMP = [
  [0.0, '#3a6ea5'],
  [0.25, '#78b7a6'],
  [0.5, '#f0e08a'],
  [0.75, '#ee9a45'],
  [1.0, '#b8322a'],
]

// Facts documented in the project README / model_metrics.json (not served by the API).
export const MODEL_FACTS = {
  source: 'Landsat 8/9 Collection 2 Level-2',
  period: 'March to April, 2022 to 2025',
  target: 'Median land surface temperature',
  maeC: 0.5, // spatial holdout mean absolute error
}
