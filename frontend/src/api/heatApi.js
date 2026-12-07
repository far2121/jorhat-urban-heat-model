import { API_BASE } from '../config'

export class ApiError extends Error {
  constructor(message, { status = null, kind = 'http' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.kind = kind // 'network' | 'http' | 'aborted'
  }
}

async function request(path, { signal } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, { signal })
  } catch (err) {
    if (err.name === 'AbortError') throw new ApiError('Request cancelled', { kind: 'aborted' })
    throw new ApiError('Cannot reach the heat API.', { kind: 'network' })
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    /* non-JSON body */
  }

  if (!response.ok) {
    let detail = body?.detail
    if (Array.isArray(detail)) detail = detail.map((d) => d.msg).join('; ')
    throw new ApiError(detail || `Request failed (${response.status})`, {
      status: response.status,
    })
  }
  return body
}

export const fetchHealth = (opts) => request('/api/health', opts)
export const fetchMetadata = (opts) => request('/api/heat/metadata', opts)
export const fetchHeatValue = (lon, lat, opts) =>
  request(`/api/heat/value?lon=${encodeURIComponent(lon)}&lat=${encodeURIComponent(lat)}`, opts)
