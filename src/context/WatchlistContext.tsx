import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  Show,
  UpdateWatchlistNoteInput,
  WatchlistNote,
} from '../types/show'

const STORAGE_KEY = 'screenory_watchlist_v1'

export interface WatchlistContextValue {
  items: WatchlistNote[]
  addToWatchlist: (show: Show, initialNote?: UpdateWatchlistNoteInput) => void
  removeFromWatchlist: (showId: number) => void
  updateWatchlistNote: (showId: number, updates: UpdateWatchlistNoteInput) => void
  isInWatchlist: (showId: number) => boolean
  getWatchlistNote: (showId: number) => WatchlistNote | undefined
  clearWatchlist: () => void
}

const WatchlistContext = createContext<WatchlistContextValue | undefined>(undefined)

function isValidWatchlistNote(value: unknown): value is WatchlistNote {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.showId === 'number' &&
    typeof candidate.showName === 'string' &&
    typeof candidate.note === 'string' &&
    typeof candidate.status === 'string' &&
    typeof candidate.addedAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  )
}

function loadWatchlistFromStorage(): WatchlistNote[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isValidWatchlistNote)
  } catch {
    return []
  }
}

export interface WatchlistProviderProps {
  children: ReactNode
}

export function WatchlistProvider({ children }: WatchlistProviderProps) {
  const [items, setItems] = useState<WatchlistNote[]>(loadWatchlistFromStorage)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Abaikan error penyimpanan jika kuota penuh atau mode privat aktif
    }
  }, [items])

  const addToWatchlist = useCallback(
    (show: Show, initialNote?: UpdateWatchlistNoteInput) => {
      setItems((prev) => {
        if (prev.some((item) => item.showId === show.id)) {
          return prev
        }

        const now = new Date().toISOString()
        const newItem: WatchlistNote = {
          showId: show.id,
          showName: show.name,
          posterUrl: show.image?.medium ?? show.image?.original ?? null,
          genres: show.genres,
          rating: show.rating.average,
          premiered: show.premiered,
          status: initialNote?.status ?? 'plan_to_watch',
          note: initialNote?.note ?? '',
          personalRating: initialNote?.personalRating ?? null,
          addedAt: now,
          updatedAt: now,
        }

        return [newItem, ...prev]
      })
    },
    [],
  )

  const removeFromWatchlist = useCallback((showId: number) => {
    setItems((prev) => prev.filter((item) => item.showId !== showId))
  }, [])

  const updateWatchlistNote = useCallback(
    (showId: number, updates: UpdateWatchlistNoteInput) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.showId !== showId) {
            return item
          }

          return {
            ...item,
            status: updates.status ?? item.status,
            note: updates.note ?? item.note,
            personalRating:
              updates.personalRating !== undefined
                ? updates.personalRating
                : item.personalRating,
            updatedAt: new Date().toISOString(),
          }
        }),
      )
    },
    [],
  )

  const isInWatchlist = useCallback(
    (showId: number) => items.some((item) => item.showId === showId),
    [items],
  )

  const getWatchlistNote = useCallback(
    (showId: number) => items.find((item) => item.showId === showId),
    [items],
  )

  const clearWatchlist = useCallback(() => {
    setItems([])
  }, [])

  const value = useMemo<WatchlistContextValue>(
    () => ({
      items,
      addToWatchlist,
      removeFromWatchlist,
      updateWatchlistNote,
      isInWatchlist,
      getWatchlistNote,
      clearWatchlist,
    }),
    [
      items,
      addToWatchlist,
      removeFromWatchlist,
      updateWatchlistNote,
      isInWatchlist,
      getWatchlistNote,
      clearWatchlist,
    ],
  )

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWatchlist(): WatchlistContextValue {
  const context = useContext(WatchlistContext)

  if (!context) {
    throw new Error('useWatchlist harus digunakan di dalam WatchlistProvider.')
  }

  return context
}
