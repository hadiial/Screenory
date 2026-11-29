import { Link, useParams } from 'react-router-dom'
import { StatusState } from '../components/StatusState'
import { useWatchlist } from '../context/WatchlistContext'
import { useShowDetail } from '../hooks/useShowDetail'
import type { WatchStatus } from '../types/show'

function stripHtmlTags(html: string | null): string {
  if (!html) {
    return 'Ringkasan untuk tayangan ini belum tersedia.'
  }

  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function ShowDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: show, loading, error, isEmpty, refetch } = useShowDetail(id)
  const {
    addToWatchlist,
    removeFromWatchlist,
    updateWatchlistNote,
    getWatchlistNote,
  } = useWatchlist()

  const savedItem = show ? getWatchlistNote(show.id) : undefined
  const inWatchlist = Boolean(savedItem)

  const handleToggleWatchlist = () => {
    if (!show) return

    if (inWatchlist) {
      removeFromWatchlist(show.id)
    } else {
      addToWatchlist(show)
    }
  }

  return (
    <section>
      <Link to="/" className="back-link">
        &larr; Kembali ke Explore
      </Link>

      {loading && (
        <StatusState
          variant="loading"
          title="Memuat detail tayangan..."
          description="Mengambil informasi lengkap tayangan dari TVMaze API."
        />
      )}

      {!loading && error && (
        <StatusState
          variant="error"
          title="Gagal memuat detail tayangan"
          description={error}
          onRetry={refetch}
          action={
            <Link to="/" className="btn btn--secondary">
              Ke Beranda
            </Link>
          }
        />
      )}

      {!loading && !error && isEmpty && (
        <StatusState
          variant="empty"
          title="Tayangan tidak ditemukan"
          description="ID tayangan tidak tersedia atau tidak ditemukan."
          action={
            <Link to="/" className="btn btn--primary">
              Jelajahi Katalog
            </Link>
          }
        />
      )}

      {!loading && !error && show && (
        <>
          <article className="detail-card">
            <div className="detail-card__poster">
              {show.image?.original || show.image?.medium ? (
                <img
                  src={show.image.original ?? show.image.medium}
                  alt={`Poster ${show.name}`}
                />
              ) : (
                <div className="show-card__placeholder">Poster tidak tersedia</div>
              )}
            </div>

            <div>
              <h1 className="detail-card__title">{show.name}</h1>

              {show.genres.length > 0 && (
                <div className="genre-list">
                  {show.genres.map((genre) => (
                    <span key={genre} className="genre-chip">
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              <div className="detail-card__stats">
                <span className="stat-pill">
                  ★ Rating:{' '}
                  {show.rating.average !== null
                    ? `${show.rating.average.toFixed(1)} / 10`
                    : 'N/A'}
                </span>
                <span className="stat-pill">Status: {show.status}</span>
                {show.language && (
                  <span className="stat-pill">Bahasa: {show.language}</span>
                )}
                {show.averageRuntime && (
                  <span className="stat-pill">
                    Durasi: {show.averageRuntime} menit
                  </span>
                )}
              </div>

              <p className="detail-card__summary">
                {stripHtmlTags(show.summary)}
              </p>

              <div className="detail-card__meta-grid">
                <div>
                  <span className="detail-meta-item__label">Tayang Perdana</span>
                  <span className="detail-meta-item__value">
                    {show.premiered ?? 'Tidak diketahui'}
                  </span>
                </div>
                <div>
                  <span className="detail-meta-item__label">Jaringan / Platform</span>
                  <span className="detail-meta-item__value">
                    {show.network?.name ?? show.webChannel?.name ?? 'Tidak diketahui'}
                  </span>
                </div>
                <div>
                  <span className="detail-meta-item__label">Jadwal</span>
                  <span className="detail-meta-item__value">
                    {show.schedule.days.length > 0
                      ? `${show.schedule.days.join(', ')}${
                          show.schedule.time ? ` (${show.schedule.time})` : ''
                        }`
                      : 'Fleksibel'}
                  </span>
                </div>
                <div>
                  <span className="detail-meta-item__label">Tipe</span>
                  <span className="detail-meta-item__value">{show.type}</span>
                </div>
              </div>

              <div className="detail-card__actions">
                <button
                  type="button"
                  className={`btn ${inWatchlist ? 'btn--saved' : 'btn--primary'}`}
                  onClick={handleToggleWatchlist}
                  aria-pressed={inWatchlist}
                >
                  {inWatchlist ? '✓ Hapus dari Watchlist' : '+ Tambah ke Watchlist'}
                </button>

                {show.officialSite && (
                  <a
                    href={show.officialSite}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--secondary"
                  >
                    Situs Resmi ↗
                  </a>
                )}

                {inWatchlist && (
                  <Link to="/watchlist" className="btn btn--secondary">
                    Buka Watchlist
                  </Link>
                )}
              </div>
            </div>
          </article>

          {savedItem && (
            <section className="panel" aria-label="Catatan watchlist pribadi">
              <h2 className="panel__title">Catatan &amp; Status Tontonan Anda</h2>

              <div className="watchlist-form-grid">
                <div className="field">
                  <label htmlFor="detail-watch-status" className="field__label">
                    Status Menonton
                  </label>
                  <select
                    id="detail-watch-status"
                    className="field__select"
                    value={savedItem.status}
                    onChange={(event) =>
                      updateWatchlistNote(show.id, {
                        status: event.target.value as WatchStatus,
                      })
                    }
                  >
                    <option value="plan_to_watch">Plan to Watch</option>
                    <option value="watching">Watching</option>
                    <option value="completed">Completed</option>
                    <option value="dropped">Dropped</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="detail-personal-rating" className="field__label">
                    Rating Pribadi (1–10)
                  </label>
                  <input
                    id="detail-personal-rating"
                    type="number"
                    min={1}
                    max={10}
                    step={0.5}
                    className="field__input"
                    placeholder="Contoh: 8.5"
                    value={savedItem.personalRating ?? ''}
                    onChange={(event) => {
                      const raw = event.target.value
                      const parsed = raw === '' ? null : Number(raw)
                      updateWatchlistNote(show.id, {
                        personalRating:
                          parsed !== null && !Number.isNaN(parsed)
                            ? Math.min(10, Math.max(1, parsed))
                            : null,
                      })
                    }}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="detail-watch-note" className="field__label">
                  Catatan / Ulasan Pribadi
                </label>
                <textarea
                  id="detail-watch-note"
                  className="field__textarea"
                  placeholder="Tulis kesan, episode terakhir yang ditonton, atau ulasan singkat..."
                  value={savedItem.note}
                  onChange={(event) =>
                    updateWatchlistNote(show.id, { note: event.target.value })
                  }
                />
              </div>
            </section>
          )}
        </>
      )}
    </section>
  )
}
