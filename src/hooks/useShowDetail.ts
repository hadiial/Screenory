import { useCallback, useEffect, useState } from 'react'
import { fetchShowById } from '../services/showsApi'
import type { Show } from '../types/show'

export interface UseShowDetailResult {
  data: Show | null
  loading: boolean
  error: string | null
  isEmpty: boolean
  refetch: () => void
}

interface ShowDetailState {
  data: Show | null
  loading: boolean
  error: string | null
}

export function useShowDetail(id: number | string | undefined): UseShowDetailResult {
  const [state, setState] = useState<ShowDetailState>({
    data: null,
    loading: Boolean(id),
    error: null,
  })
  const [reloadCount, setReloadCount] = useState(0)

  const refetch = useCallback(() => {
    setReloadCount((prev) => prev + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let isActive = true

    const loadShowDetail = async () => {
      if (id === undefined || String(id).trim() === '') {
        setState({
          data: null,
          loading: false,
          error: null,
        })
        return
      }

      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }))

      try {
        const show = await fetchShowById(id, controller.signal)
        if (!isActive) return

        setState({
          data: show,
          loading: false,
          error: null,
        })
      } catch (err) {
        if (!isActive) return
        if (err instanceof DOMException && err.name === 'AbortError') return

        const message =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memuat detail tayangan.'

        setState({
          data: null,
          loading: false,
          error: message,
        })
      }
    }

    void loadShowDetail()

    return () => {
      isActive = false
      controller.abort()
    }
  }, [id, reloadCount])

  const isEmpty = !state.loading && !state.error && state.data === null

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    isEmpty,
    refetch,
  }
}
