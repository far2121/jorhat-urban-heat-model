import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchHeatValue } from '../api/heatApi'
import { isValidLonLat } from '../utils/geo'

const IDLE = { status: 'idle', point: null, value: null, error: null }

/**
 * Queries estimated LST for a point.
 * status: 'idle' | 'loading' | 'success' | 'error'
 * Starting a new query cancels the previous one, so a slow earlier response
 * can never overwrite a newer selection.
 */
export function useHeatQuery(onUnreachable) {
  const [state, setState] = useState(IDLE)
  const controllerRef = useRef(null)
  const unreachableRef = useRef(onUnreachable)
  useEffect(() => { unreachableRef.current = onUnreachable })

  useEffect(() => () => controllerRef.current?.abort(), [])

  const query = useCallback(async (lon, lat) => {
    controllerRef.current?.abort()
    if (!isValidLonLat(lon, lat)) {
      setState({ status: 'error', point: null, value: null,
        error: { title: 'Invalid coordinates', message: 'Longitude must be between -180 and 180 and latitude between -90 and 90.' } })
      return
    }
    const controller = new AbortController()
    controllerRef.current = controller
    const point = { lon, lat }
    setState({ status: 'loading', point, value: null, error: null })
    try {
      const data = await fetchHeatValue(lon, lat, { signal: controller.signal })
      setState({ status: 'success', point, value: data.predicted_lst_c, error: null })
    } catch (err) {
      if (err.kind === 'aborted') return
      if (isUnreachable(err)) unreachableRef.current?.()
      setState({ status: 'error', point, value: null, error: describeError(err) })
    }
  }, [])

  const clear = useCallback(() => {
    controllerRef.current?.abort()
    setState(IDLE)
  }, [])

  return { ...state, query, clear }
}

// Network failure, or a proxy/gateway reporting that the backend is down.
const isUnreachable = (err) => err.kind === 'network' || [502, 503, 504].includes(err.status)

function describeError(err) {
  if (isUnreachable(err)) {
    return { title: 'Backend not reachable',
      message: 'Start the FastAPI server on port 8001, then try again.' }
  }
  if (err.status === 404 && /outside study area/i.test(err.message)) {
    return { title: 'Outside the study area',
      message: 'There are no predictions here. Choose a point inside the outlined area.' }
  }
  if (err.status === 404 && /no data/i.test(err.message)) {
    return { title: 'No data at this location',
      message: 'The prediction raster has no valid value for this grid cell.' }
  }
  return { title: 'Could not get a temperature', message: err.message }
}
