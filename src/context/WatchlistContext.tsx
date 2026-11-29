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
  WatchStatus,
} from '../types/show'

const STORAGE_KEY = 'screenory_watchlist_v1'

const VALID_STATUSES: WatchStatus[] = [
  'plan_to_watch',
  'watching',
  'completed',
  'dropped',
]

export interface WatchlistContextValue {
  items: WatchlistNote[]
  addToWatchlist: (show: Show, initialNote?: UpdateWatchlistNoteInput) => void
  removeFromWatchlist: (showId: number) => void
  updateWatchlistNote: (showId: number, updates: UpdateWatchlistNoteInput) => void
  clearWatchlistNote: (showId: number) => void
  isInWatchlist: (showId: number) => boolean
  getWatchlistNote: (showId: number) => WatchlistNote | undefined
  clearWatchlist: () => void
}

const WatchlistContext = createContext<WatchlistContextValue | undefined>(undefined)

function normalizeWatchlistNote(value: unknown): WatchlistNote | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }

  const candidate = value as Record<string, unknown>
  if (
    typeof candidate.showId !== 'number' ||
    typeof candidate.showName !== 'string' ||
    typeof candidate.note !== 'string' ||
    typeof candidate.addedAt !== 'string' ||
    typeof candidate.updatedAt !== 'string'
  ) {
    return null
  }

  const status: WatchStatus =
    typeof candidate.status === 'string' &&
    VALID_STATUSES.includes(candidate.status as WatchStatus)
      ? (candidate.status as WatchStatus)
      : 'plan_to_watch'

  return {
    showId: candidate.showId,
    showName: candidate.showName,
    posterUrl: typeof candidate.posterUrl === 'string' ? candidate.posterUrl : null,
    genres: Array.isArray(candidate.genres)
      ? candidate.genres.filter((genre): genre is string => typeof genre === 'string')
      : [],
    rating: typeof candidate.rating === 'number' ? candidate.rating : null,
    premiered: typeof candidate.premiered === 'string' ? candidate.premiered : null,
    status,
    noteTitle: typeof candidate.noteTitle === 'string' ? candidate.noteTitle : '',
    note: candidate.note,
    personalRating:
      typeof candidate.personalRating === 'number' ? candidate.personalRating : null,
    addedAt: candidate.addedAt,
    updatedAt: candidate.updatedAt,
  }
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

    return parsed
      .map(normalizeWatchlistNote)
      .filter((item): item is WatchlistNote => item !== null)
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
        const now = new Date().toISOString()
        const existingIndex = prev.findIndex((item) => item.showId === show.id)

        if (existingIndex !== -1) {
          if (!initialNote) {
            return prev
          }

          return prev.map((item) =>
            item.showId === show.id
              ? {
                  ...item,
                  status: initialNote.status ?? item.status,
                  noteTitle: initialNote.noteTitle ?? item.noteTitle,
                  note: initialNote.note ?? item.note,
                  personalRating:
                    initialNote.personalRating !== undefined
                      ? initialNote.personalRating
                      : item.personalRating,
                  updatedAt: now,
                }
              : item,
          )
        }

        const newItem: WatchlistNote = {
          showId: show.id,
          showName: show.name,
          posterUrl: show.image?.medium ?? show.image?.original ?? null,
          genres: show.genres,
          rating: show.rating.average,
          premiered: show.premiered,
          status: initialNote?.status ?? 'plan_to_watch',
          noteTitle: initialNote?.noteTitle ?? '',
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
            noteTitle: updates.noteTitle ?? item.noteTitle,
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

  const clearWatchlistNote = useCallback((showId: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.showId === showId
          ? {
              ...item,
              noteTitle: '',
              note: '',
              personalRating: null,
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    )
  }, [])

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
      clearWatchlistNote,
      isInWatchlist,
      getWatchlistNote,
      clearWatchlist,
    }),
    [
      items,
      addToWatchlist,
      removeFromWatchlist,
      updateWatchlistNote,
      clearWatchlistNote,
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
