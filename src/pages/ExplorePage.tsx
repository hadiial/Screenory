import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FilterToolbar } from '../components/FilterToolbar'
import { Pagination } from '../components/Pagination'
import { ShowCard } from '../components/ShowCard'
import { StatusState } from '../components/StatusState'
import { useWatchlist } from '../context/WatchlistContext'
import { useShows } from '../hooks/useShows'
import type { Show, ShowSortBy, ShowStatusFilter } from '../types/show'

const PAGE_SIZE = 12
const DEFAULT_SORT: ShowSortBy = 'rating-desc'
const VALID_SORTS: ShowSortBy[] = ['rating-desc', 'title-asc', 'newest']
const VALID_STATUSES: ShowStatusFilter[] = [
  'all',
  'Running',
  'Ended',
  'To Be Determined',
  'In Development',
]

function parseSortParam(value: string | null): ShowSortBy {
  if (value && VALID_SORTS.includes(value as ShowSortBy)) {
    return value as ShowSortBy
  }
  return DEFAULT_SORT
}

function parseStatusParam(value: string | null): ShowStatusFilter {
  if (value && VALID_STATUSES.includes(value as ShowStatusFilter)) {
    return value as ShowStatusFilter
  }
  return 'all'
}

function parsePageParam(value: string | null): number {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1
  }
  return parsed
}

function sortShows(shows: Show[], sortBy: ShowSortBy): Show[] {
  const sorted = [...shows]

  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'rating-desc':
        return (b.rating.average ?? -1) - (a.rating.average ?? -1)
      case 'title-asc':
        return a.name.localeCompare(b.name)
      case 'newest':
        return (b.premiered ?? '').localeCompare(a.premiered ?? '')
    }
  })

  return sorted
}

export function ExplorePage() {
  const { data: shows, loading, error, isEmpty, refetch } = useShows()
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist()
  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get('q') ?? ''
  const genre = searchParams.get('genre') ?? 'all'
  const status = parseStatusParam(searchParams.get('status'))
  const sortBy = parseSortParam(searchParams.get('sort'))
  const currentPage = parsePageParam(searchParams.get('page'))

  const availableGenres = useMemo(() => {
    const genreSet = new Set<string>()
    shows.forEach((show) => {
      show.genres.forEach((item) => genreSet.add(item))
    })
    return Array.from(genreSet).sort((a, b) => a.localeCompare(b))
  }, [shows])

  const filteredShows = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    const matched = shows.filter((show) => {
      if (keyword && !show.name.toLowerCase().includes(keyword)) {
        return false
      }

      if (genre !== 'all' && !show.genres.includes(genre)) {
        return false
      }

      if (status !== 'all' && show.status !== status) {
        return false
      }

      return true
    })

    return sortShows(matched, sortBy)
  }, [shows, search, genre, status, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredShows.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedShows = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE
    return filteredShows.slice(startIndex, startIndex + PAGE_SIZE)
  }, [filteredShows, safePage])

  const hasActiveFilters =
    search.trim() !== '' ||
    genre !== 'all' ||
    status !== 'all' ||
    sortBy !== DEFAULT_SORT ||
    currentPage > 1

  const updateUrlParam = (
    key: 'q' | 'genre' | 'status' | 'sort' | 'page',
    value: string,
    resetPage = true,
  ) => {
    const next = new URLSearchParams(searchParams)

    const shouldDelete =
      value === '' ||
      (key === 'genre' && value === 'all') ||
      (key === 'status' && value === 'all') ||
      (key === 'sort' && value === DEFAULT_SORT) ||
      (key === 'page' && value === '1')

    if (shouldDelete) {
      next.delete(key)
    } else {
      next.set(key, value)
    }

    if (resetPage && key !== 'page') {
      next.delete('page')
    }

    setSearchParams(next, { replace: key === 'q' })
  }

  const handleResetFilters = () => {
    setSearchParams({})
  }

  const handleToggleWatchlist = (show: Show) => {
    if (isInWatchlist(show.id)) {
      removeFromWatchlist(show.id)
    } else {
      addToWatchlist(show)
    }
  }

  const handlePageChange = (page: number) => {
    updateUrlParam('page', String(page), false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">Katalog TVMaze</span>
          <h1 className="page-header__title">Eksplorasi Serial &amp; Tayangan</h1>
          <p className="page-header__subtitle">
            Temukan serial favorit berdasarkan genre, status penayangan, dan rating,
            lalu simpan ke watchlist pribadi Anda.
          </p>
        </div>
      </div>

      <FilterToolbar
        search={search}
        genre={genre}
        status={status}
        sortBy={sortBy}
        genres={availableGenres}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(value) => updateUrlParam('q', value)}
        onGenreChange={(value) => updateUrlParam('genre', value)}
        onStatusChange={(value) => updateUrlParam('status', value)}
        onSortChange={(value) => updateUrlParam('sort', value)}
        onReset={handleResetFilters}
      />

      {loading && (
        <StatusState
          variant="loading"
          title="Memuat katalog tayangan..."
          description="Mengambil daftar serial terbaru dari TVMaze Public API."
        />
      )}

      {!loading && error && (
        <StatusState
          variant="error"
          title="Gagal memuat katalog"
          description={error}
          onRetry={refetch}
        />
      )}

      {!loading && !error && isEmpty && (
        <StatusState
          variant="empty"
          title="Katalog kosong"
          description="Tidak ada data tayangan yang dikembalikan oleh server."
          onRetry={refetch}
          retryLabel="Muat Ulang"
        />
      )}

      {!loading && !error && !isEmpty && filteredShows.length === 0 && (
        <StatusState
          variant="empty"
          title="Tayangan tidak ditemukan"
          description="Coba ubah kata kunci pencarian atau reset filter yang sedang aktif."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleResetFilters}
            >
              Reset Filter
            </button>
          }
        />
      )}

      {!loading && !error && paginatedShows.length > 0 && (
        <>
          <div className="catalog-meta">
            <span>
              Ditemukan <strong>{filteredShows.length}</strong> tayangan
            </span>
            <span>
              Halaman {safePage} dari {totalPages}
            </span>
          </div>

          <div className="show-grid">
            {paginatedShows.map((show) => (
              <ShowCard
                key={show.id}
                show={show}
                inWatchlist={isInWatchlist(show.id)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredShows.length}
            pageSize={PAGE_SIZE}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  )
}
