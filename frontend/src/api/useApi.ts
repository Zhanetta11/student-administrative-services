import { useCallback, useEffect, useRef, useState } from 'react'

export interface ApiState<T> {
  data: T | null
  error: unknown
  loading: boolean
  reload: () => Promise<void>
  setData: (data: T) => void
}

export function useApi<T>(load: () => Promise<T>): ApiState<T> {
  const [state, setState] = useState<{ data: T | null; error: unknown; loading: boolean }>({
    data: null,
    error: null,
    loading: true,
  })
  const latestCall = useRef(0)

  const reload = useCallback(async () => {
    const call = ++latestCall.current
    setState((current) => ({ ...current, loading: true, error: null }))
    try {
      const data = await load()
      if (call === latestCall.current) setState({ data, error: null, loading: false })
    } catch (error) {
      if (call === latestCall.current) setState((current) => ({ ...current, error, loading: false }))
    }
  }, [load])

  const setData = useCallback((data: T) => {
    latestCall.current++
    setState({ data, error: null, loading: false })
  }, [])

  useEffect(() => {
    void reload()
    return () => {
      latestCall.current++
    }
  }, [reload])

  return { ...state, reload, setData }
}