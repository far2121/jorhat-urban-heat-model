import { useCallback, useEffect, useState } from 'react'
import { fetchHealth, fetchMetadata } from '../api/heatApi'
import { studyAreaFromMetadata } from '../utils/geo'

/**
 * Checks the backend health endpoint and loads raster metadata.
 * status: 'checking' | 'online' | 'offline' | 'no-raster'
 */
export function useBackend() {
  const [state, setState] = useState({ status: 'checking', metadata: null, studyArea: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    ;(async () => {
      setState((s) => ({ ...s, status: 'checking' }))
      try {
        const health = await fetchHealth({ signal })
        if (!health.raster_available) {
          setState({ status: 'no-raster', metadata: null, studyArea: null })
          return
        }
        const metadata = await fetchMetadata({ signal })
        setState({ status: 'online', metadata, studyArea: studyAreaFromMetadata(metadata) })
      } catch (err) {
        if (err.kind !== 'aborted') setState({ status: 'offline', metadata: null, studyArea: null })
      }
    })()
    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
