import type { ShowSortBy, ShowStatusFilter } from '../types/show'

export interface FilterToolbarProps {
  search: string
  genre: string
  status: ShowStatusFilter
  sortBy: ShowSortBy
  genres: string[]
  hasActiveFilters: boolean
  onSearchChange: (value: string) => void
  onGenreChange: (value: string) => void
  onStatusChange: (value: ShowStatusFilter) => void
  onSortChange: (value: ShowSortBy) => void
  onReset: () => void
}

export function FilterToolbar({
  search,
  genre,
  status,
  sortBy,
  genres,
  hasActiveFilters,
  onSearchChange,
  onGenreChange,
  onStatusChange,
  onSortChange,
  onReset,
}: FilterToolbarProps) {
  return (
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
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="explore-genre" className="field__label">
          Genre
        </label>
        <select
          id="explore-genre"
          className="field__select"
          value={genre}
          onChange={(event) => onGenreChange(event.target.value)}
        >
          <option value="all">Semua Genre</option>
          {genres.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="explore-status" className="field__label">
          Status Tayang
        </label>
        <select
          id="explore-status"
          className="field__select"
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value as ShowStatusFilter)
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
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value as ShowSortBy)}
        >
          <option value="rating-desc">Rating Tertinggi</option>
          <option value="title-asc">Judul (A–Z)</option>
          <option value="newest">Terbaru</option>
        </select>
      </div>

      <button
        type="button"
        className="btn btn--secondary"
        onClick={onReset}
        disabled={!hasActiveFilters}
      >
        Reset Filter
      </button>
    </div>
  )
}
