import { HEAT_RAMP, LEGEND } from '../config'

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const rgbToHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

/** Position of a temperature on the legend scale, clamped to 0..1. */
export function scaleFraction(tempC) {
  return Math.min(1, Math.max(0, (tempC - LEGEND.min) / (LEGEND.max - LEGEND.min)))
}

/** Hex colour for a temperature, interpolated along the heat ramp. */
export function heatColor(tempC) {
  const f = scaleFraction(tempC)
  for (let i = 1; i < HEAT_RAMP.length; i++) {
    const [f1, c1] = HEAT_RAMP[i]
    if (f <= f1) {
      const [f0, c0] = HEAT_RAMP[i - 1]
      const t = (f - f0) / (f1 - f0)
      const a = hexToRgb(c0), b = hexToRgb(c1)
      return rgbToHex(a.map((v, k) => v + (b[k] - v) * t))
    }
  }
  return HEAT_RAMP[HEAT_RAMP.length - 1][1]
}

export const rampGradientCss = () =>
  `linear-gradient(to right, ${HEAT_RAMP.map(([f, c]) => `${c} ${f * 100}%`).join(', ')})`

export const legendTicks = () => {
  const ticks = []
  for (let v = LEGEND.min; v <= LEGEND.max; v += LEGEND.step) ticks.push(v)
  return ticks
}
