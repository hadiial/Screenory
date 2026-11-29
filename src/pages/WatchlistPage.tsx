import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusState } from '../components/StatusState'
import { useWatchlist } from '../context/WatchlistContext'
import type { WatchStatus } from '../types/show'

type WatchlistFilter = 'all' | WatchStatus

const STATUS_LABELS: Record<WatchStatus, string> = {
  plan_to_watch: 'Plan to Watch',
  watching: 'Watching',
  completed: 'Completed',
  dropped: 'Dropped',
}

export function WatchlistPage() {
  const { items, removeFromWatchlist, updateWatchlistNote, clearWatchlist } =
    useWatchlist()
  const [statusFilter, setStatusFilter] = useState<WatchlistFilter>('all')

  const filteredItems = useMemo(() => {
    if (statusFilter === 'all') {
      return items
    }
    return items.filter((item) => item.status === statusFilter)
  }, [items, statusFilter])

  const handleClearAll = () => {
    if (window.confirm('Hapus semua tayangan dari watchlist Anda?')) {
      clearWatchlist()
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">Koleksi Lokal</span>
          <h1 className="page-header__title">Watchlist &amp; Catatan Tontonan</h1>
          <p className="page-header__subtitle">
            Kelola daftar tontonan, status progres, rating pribadi, dan catatan ulasan
            yang tersimpan otomatis di browser Anda.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={handleClearAll}
          >
            Kosongkan Watchlist
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <StatusState
          variant="empty"
          title="Watchlist Anda masih kosong"
          description="Tambahkan serial favorit dari halaman Explore untuk mulai melacak progres dan menulis catatan tontonan."
          action={
            <Link to="/" className="btn btn--primary">
              Jelajahi Tayangan
            </Link>
          }
        />
      ) : (
        <>
          <div className="watchlist-filters" role="group" aria-label="Filter status watchlist">
            {(
              [
                ['all', `Semua (${items.length})`],
                ...Object.entries(STATUS_LABELS).map(([key, label]) => [
                  key,
                  `${label} (${items.filter((item) => item.status === key).length})`,
                ]),
              ] as Array<[WatchlistFilter, string]>
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`btn btn--sm ${
                  statusFilter === value ? 'btn--primary' : 'btn--secondary'
                }`}
                onClick={() => setStatusFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredItems.length === 0 ? (
            <StatusState
              variant="empty"
              title="Tidak ada tayangan pada status ini"
              description="Pilih kategori status lain untuk melihat koleksi watchlist Anda."
              action={
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setStatusFilter('all')}
                >
                  Tampilkan Semua
                </button>
              }
            />
          ) : (
            <div className="watchlist-list">
              {filteredItems.map((item) => (
                <article key={item.showId} className="watchlist-item">
                  <Link
                    to={`/shows/${item.showId}`}
                    className="watchlist-item__poster"
                    aria-label={`Lihat detail ${item.showName}`}
                  >
                    {item.posterUrl ? (
                      <img src={item.posterUrl} alt={`Poster ${item.showName}`} />
                    ) : (
                      <div className="show-card__placeholder">No Poster</div>
                    )}
                  </Link>

                  <div>
                    <div className="watchlist-item__header">
                      <div>
                        <Link
                          to={`/shows/${item.showId}`}
                          className="watchlist-item__title"
                        >
                          {item.showName}
                        </Link>
                        <div className="show-card__meta">
                          {item.premiered ? item.premiered.slice(0, 4) : 'TBA'}
                          {item.rating !== null ? ` · ★ ${item.rating.toFixed(1)}` : ''}
                          {item.genres.length > 0
                            ? ` · ${item.genres.slice(0, 3).join(', ')}`
                            : ''}
                        </div>
                      </div>

                      <div className="detail-card__actions">
                        <Link
                          to={`/shows/${item.showId}`}
                          className="btn btn--secondary btn--sm"
                        >
                          Detail
                        </Link>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => removeFromWatchlist(item.showId)}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="watchlist-form-grid">
                      <div className="field">
                        <label
                          htmlFor={`status-${item.showId}`}
                          className="field__label"
                        >
                          Status Menonton
                        </label>
                        <select
                          id={`status-${item.showId}`}
                          className="field__select"
                          value={item.status}
                          onChange={(event) =>
                            updateWatchlistNote(item.showId, {
                              status: event.target.value as WatchStatus,
                            })
                          }
                        >
                          {Object.entries(STATUS_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field">
                        <label
                          htmlFor={`rating-${item.showId}`}
                          className="field__label"
                        >
                          Rating Pribadi
                        </label>
                        <input
                          id={`rating-${item.showId}`}
                          type="number"
                          min={1}
                          max={10}
                          step={0.5}
                          className="field__input"
                          placeholder="1–10"
                          value={item.personalRating ?? ''}
                          onChange={(event) => {
                            const raw = event.target.value
                            const parsed = raw === '' ? null : Number(raw)
                            updateWatchlistNote(item.showId, {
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
                      <label
                        htmlFor={`note-${item.showId}`}
                        className="field__label"
                      >
                        Catatan / Ulasan
                      </label>
                      <textarea
                        id={`note-${item.showId}`}
                        className="field__textarea"
                        placeholder="Tambahkan catatan tontonan atau ulasan singkat..."
                        value={item.note}
                        onChange={(event) =>
                          updateWatchlistNote(item.showId, {
                            note: event.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="watchlist-item__footer">
                      <span>
                        Terakhir diperbarui:{' '}
                        {new Date(item.updatedAt).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
