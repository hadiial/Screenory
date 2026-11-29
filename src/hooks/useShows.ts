import { useCallback, useEffect, useState } from 'react'
import { fetchShows } from '../services/showsApi'
import type { Show } from '../types/show'

export interface UseShowsResult {
  data: Show[]
  loading: boolean
  error: string | null
  isEmpty: boolean
  refetch: () => void
}

interface ShowsState {
  data: Show[]
  loading: boolean
  error: string | null
}

export function useShows(page?: number): UseShowsResult {
  const [state, setState] = useState<ShowsState>({
    data: [],
    loading: true,
    error: null,
  })
  const [reloadCount, setReloadCount] = useState(0)

  const refetch = useCallback(() => {
    setReloadCount((prev) => prev + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let isActive = true

    const loadShows = async () => {
      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }))

      try {
        const shows = await fetchShows({ page, signal: controller.signal })
        if (!isActive) return

        setState({
          data: shows,
          loading: false,
          error: null,
        })
      } catch (err) {
        if (!isActive) return
        if (err instanceof DOMException && err.name === 'AbortError') return

        const message =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memuat daftar tayangan.'

        setState({
          data: [],
          loading: false,
          error: message,
        })
      }
    }

    void loadShows()

    return () => {
      isActive = false
      controller.abort()
    }
  }, [page, reloadCount])

  const isEmpty = !state.loading && !state.error && state.data.length === 0

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    isEmpty,
    refetch,
  }
}
