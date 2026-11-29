import { useMemo, useState } from 'react'
import { Pagination } from '../components/Pagination'
import { ShowCard } from '../components/ShowCard'
import { StatusState } from '../components/StatusState'
import { useWatchlist } from '../context/WatchlistContext'
import { useShows } from '../hooks/useShows'
import type {
  Show,
  ShowFilters,
  ShowSortBy,
  ShowStatusFilter,
} from '../types/show'

const PAGE_SIZE = 12

const INITIAL_FILTERS: ShowFilters = {
  search: '',
  genre: 'all',
  status: 'all',
  minRating: 0,
  sortBy: 'rating_desc',
}

function sortShows(shows: Show[], sortBy: ShowSortBy): Show[] {
  const sorted = [...shows]

  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'rating_desc':
        return (b.rating.average ?? -1) - (a.rating.average ?? -1)
      case 'rating_asc':
        return (a.rating.average ?? 99) - (b.rating.average ?? 99)
      case 'name_asc':
        return a.name.localeCompare(b.name)
      case 'name_desc':
        return b.name.localeCompare(a.name)
      case 'premiered_desc':
        return (b.premiered ?? '').localeCompare(a.premiered ?? '')
      case 'premiered_asc':
        return (a.premiered ?? '9999').localeCompare(b.premiered ?? '9999')
    }
  })

  return sorted
}

export function ExplorePage() {
  const { data: shows, loading, error, isEmpty, refetch } = useShows()
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist()

  const [filters, setFilters] = useState<ShowFilters>(INITIAL_FILTERS)
  const [currentPage, setCurrentPage] = useState(1)

  const availableGenres = useMemo(() => {
    const genreSet = new Set<string>()
    shows.forEach((show) => {
      show.genres.forEach((genre) => genreSet.add(genre))
    })
    return Array.from(genreSet).sort((a, b) => a.localeCompare(b))
  }, [shows])

  const filteredShows = useMemo(() => {
    const keyword = filters.search.trim().toLowerCase()

    const matched = shows.filter((show) => {
      if (keyword && !show.name.toLowerCase().includes(keyword)) {
        return false
      }

      if (filters.genre !== 'all' && !show.genres.includes(filters.genre)) {
        return false
      }

      if (filters.status !== 'all' && show.status !== filters.status) {
        return false
      }

      if (filters.minRating > 0) {
        const rating = show.rating.average ?? 0
        if (rating < filters.minRating) {
          return false
        }
      }

      return true
    })

    return sortShows(matched, filters.sortBy)
  }, [shows, filters])

  const totalPages = Math.max(1, Math.ceil(filteredShows.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedShows = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE
    return filteredShows.slice(startIndex, startIndex + PAGE_SIZE)
  }, [filteredShows, safePage])

  const updateFilter = <K extends keyof ShowFilters>(
    key: K,
    value: ShowFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS)
    setCurrentPage(1)
  }

  const handleToggleWatchlist = (show: Show) => {
    if (isInWatchlist(show.id)) {
      removeFromWatchlist(show.id)
    } else {
      addToWatchlist(show)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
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

      <div className="filter-bar" role="search" aria-label="Filter katalog tayangan">
        <div className="field">
          <label htmlFor="explore-search" className="field__label">
            Cari Judul
          </label>
          <input
            id="explore-search"
            type="search"
            className="field__input"
            placeholder="Contoh: Breaking Bad, Stranger Things..."
            value={filters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="explore-genre" className="field__label">
            Genre
          </label>
          <select
            id="explore-genre"
            className="field__select"
            value={filters.genre}
            onChange={(event) => updateFilter('genre', event.target.value)}
          >
            <option value="all">Semua Genre</option>
            {availableGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="explore-status" className="field__label">
            Status
          </label>
          <select
            id="explore-status"
            className="field__select"
            value={filters.status}
            onChange={(event) =>
              updateFilter('status', event.target.value as ShowStatusFilter)
            }
          >
            <option value="all">Semua Status</option>
            <option value="Running">Running</option>
            <option value="Ended">Ended</option>
            <option value="To Be Determined">To Be Determined</option>
            <option value="In Development">In Development</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="explore-sort" className="field__label">
            Urutkan
          </label>
          <select
            id="explore-sort"
            className="field__select"
            value={filters.sortBy}
            onChange={(event) =>
              updateFilter('sortBy', event.target.value as ShowSortBy)
            }
          >
            <option value="rating_desc">Rating Tertinggi</option>
            <option value="rating_asc">Rating Terendah</option>
            <option value="name_asc">Judul (A–Z)</option>
            <option value="name_desc">Judul (Z–A)</option>
            <option value="premiered_desc">Terbaru</option>
            <option value="premiered_asc">Terlama</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn--secondary"
          onClick={handleResetFilters}
        >
          Reset
        </button>
      </div>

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
