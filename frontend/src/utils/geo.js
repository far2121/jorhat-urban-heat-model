import proj4 from 'proj4'

export function isValidLonLat(lon, lat) {
  return (
    Number.isFinite(lon) && Number.isFinite(lat) &&
    lon >= -180 && lon <= 180 && lat >= -90 && lat <= 90
  )
}

export function formatCoord(value, pos, neg, digits = 4) {
  return `${Math.abs(value).toFixed(digits)}° ${value >= 0 ? pos : neg}`
}
export const formatLon = (lon, digits) => formatCoord(lon, 'E', 'W', digits)
export const formatLat = (lat, digits) => formatCoord(lat, 'N', 'S', digits)

// Builds a proj4 converter to WGS84 for the raster CRS reported by the API.
// Supports EPSG:4326 and WGS84 UTM zones (EPSG:326xx north, EPSG:327xx south).
function converterFor(crs) {
  if (crs === 'EPSG:4326') return (x, y) => [x, y]
  const m = /^EPSG:(326|327)(\d{2})$/.exec(crs || '')
  if (!m) return null
  const def = `+proj=utm +zone=${Number(m[2])}${m[1] === '327' ? ' +south' : ''} +datum=WGS84 +units=m +no_defs`
  return (x, y) => proj4(def, 'EPSG:4326', [x, y])
}

/**
 * Converts the raster metadata ({crs, bounds:[left,bottom,right,top]}) into a
 * closed outline ring of [lon, lat] pairs plus the centre point.
 * Returns null when the CRS is not supported.
 */
export function studyAreaFromMetadata(meta) {
  const convert = converterFor(meta?.crs)
  if (!convert || !Array.isArray(meta.bounds)) return null
  const [l, b, r, t] = meta.bounds
  const N = 24 // sample each edge so the outline follows the projected grid
  const lerp = (a, z, i) => a + ((z - a) * i) / N
  const ring = []
  for (let i = 0; i < N; i++) ring.push(convert(lerp(l, r, i), b))
  for (let i = 0; i < N; i++) ring.push(convert(r, lerp(b, t, i)))
  for (let i = 0; i < N; i++) ring.push(convert(lerp(r, l, i), t))
  for (let i = 0; i < N; i++) ring.push(convert(l, lerp(t, b, i)))
  ring.push(ring[0])
  const [cLon, cLat] = convert((l + r) / 2, (b + t) / 2)
  return { ring, center: { lon: cLon, lat: cLat } }
}
