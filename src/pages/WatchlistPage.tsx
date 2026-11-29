import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { StatusState } from '../components/StatusState'
import { useWatchlist } from '../context/WatchlistContext'
import type { WatchlistNote, WatchStatus } from '../types/show'
import { formatDate } from '../utils/date'

type WatchlistFilter = 'all' | WatchStatus

interface EditNoteErrors {
  noteTitle?: string
  note?: string
  personalRating?: string
}

const STATUS_LABELS: Record<WatchStatus, string> = {
  plan_to_watch: 'Plan to Watch',
  watching: 'Watching',
  completed: 'Completed',
  dropped: 'Dropped',
}

function validateEditNote(
  noteTitle: string,
  note: string,
  ratingInput: string,
): EditNoteErrors {
  const errors: EditNoteErrors = {}

  if (noteTitle.trim().length === 0) {
    errors.noteTitle = 'Judul catatan wajib diisi.'
  }

  if (note.trim().length < 10) {
    errors.note = 'Isi ulasan minimal 10 karakter.'
  }

  if (ratingInput.trim() === '') {
    errors.personalRating = 'Skor wajib diisi antara 1 hingga 10.'
  } else {
    const parsed = Number(ratingInput)
    if (Number.isNaN(parsed) || parsed < 1 || parsed > 10) {
      errors.personalRating = 'Skor harus berupa angka antara 1 sampai 10.'
    }
  }

  return errors
}

interface WatchlistCardProps {
  item: WatchlistNote
  onUpdateNote: (
    showId: number,
    updates: {
      status: WatchStatus
      noteTitle: string
      note: string
      personalRating: number
    },
  ) => void
  onDeleteNote: (showId: number) => void
  onRemoveShow: (showId: number) => void
}

function WatchlistCard({
  item,
  onUpdateNote,
  onDeleteNote,
  onRemoveShow,
}: WatchlistCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [noteTitle, setNoteTitle] = useState(item.noteTitle)
  const [note, setNote] = useState(item.note)
  const [ratingInput, setRatingInput] = useState(
    item.personalRating !== null ? String(item.personalRating) : '',
  )
  const [status, setStatus] = useState<WatchStatus>(item.status)
  const [errors, setErrors] = useState<EditNoteErrors>({})

  const hasNote =
    item.noteTitle.trim() !== '' ||
    item.note.trim() !== '' ||
    item.personalRating !== null

  const startEditing = () => {
    setNoteTitle(item.noteTitle)
    setNote(item.note)
    setRatingInput(
      item.personalRating !== null ? String(item.personalRating) : '',
    )
    setStatus(item.status)
    setErrors({})
    setIsEditing(true)
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateEditNote(noteTitle, note, ratingInput)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    onUpdateNote(item.showId, {
      status,
      noteTitle: noteTitle.trim(),
      note: note.trim(),
      personalRating: Number(ratingInput),
    })

    setErrors({})
    setIsEditing(false)
  }

  const handleCancel = () => {
    setIsEditing(false)
    setErrors({})
  }

  return (
    <article className="watchlist-item">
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
              {STATUS_LABELS[item.status]}
              {item.premiered ? ` · ${formatDate(item.premiered)}` : ''}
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
            {!isEditing && (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={startEditing}
              >
                {hasNote ? 'Edit Catatan' : 'Tulis Catatan'}
              </button>
            )}
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => onRemoveShow(item.showId)}
            >
              Hapus
            </button>
          </div>
        </div>

        {isEditing ? (
          <form className="review-form" onSubmit={handleSave} noValidate>
            <div className="review-form__row">
              <div className="field">
                <label
                  htmlFor={`edit-title-${item.showId}`}
                  className="field__label"
                >
                  Judul Catatan <span className="field__required">*</span>
                </label>
                <input
                  id={`edit-title-${item.showId}`}
                  type="text"
                  className={`field__input ${
                    errors.noteTitle ? 'field__input--error' : ''
                  }`}
                  placeholder="Judul catatan ulasan"
                  value={noteTitle}
                  onChange={(event) => {
                    setNoteTitle(event.target.value)
                    if (errors.noteTitle) {
                      setErrors((prev) => ({ ...prev, noteTitle: undefined }))
                    }
                  }}
                  aria-invalid={Boolean(errors.noteTitle)}
                />
                {errors.noteTitle && (
                  <p className="field__error" role="alert">
                    {errors.noteTitle}
                  </p>
                )}
              </div>

              <div className="field">
                <label
                  htmlFor={`edit-rating-${item.showId}`}
                  className="field__label"
                >
                  Skor (1–10) <span className="field__required">*</span>
                </label>
                <input
                  id={`edit-rating-${item.showId}`}
                  type="number"
                  min={1}
                  max={10}
                  step={0.5}
                  className={`field__input ${
                    errors.personalRating ? 'field__input--error' : ''
                  }`}
                  placeholder="1–10"
                  value={ratingInput}
                  onChange={(event) => {
                    setRatingInput(event.target.value)
                    if (errors.personalRating) {
                      setErrors((prev) => ({
                        ...prev,
                        personalRating: undefined,
                      }))
                    }
                  }}
                  aria-invalid={Boolean(errors.personalRating)}
                />
                {errors.personalRating && (
                  <p className="field__error" role="alert">
                    {errors.personalRating}
                  </p>
                )}
              </div>

              <div className="field">
                <label
                  htmlFor={`edit-status-${item.showId}`}
                  className="field__label"
                >
                  Status Menonton
                </label>
                <select
                  id={`edit-status-${item.showId}`}
                  className="field__select"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as WatchStatus)
                  }
                >
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label
                htmlFor={`edit-note-${item.showId}`}
                className="field__label"
              >
                Isi Ulasan <span className="field__required">*</span>
              </label>
              <textarea
                id={`edit-note-${item.showId}`}
                className={`field__textarea ${
                  errors.note ? 'field__input--error' : ''
                }`}
                placeholder="Tulis ulasan minimal 10 karakter..."
                value={note}
                onChange={(event) => {
                  setNote(event.target.value)
                  if (errors.note) {
                    setErrors((prev) => ({ ...prev, note: undefined }))
                  }
                }}
                aria-invalid={Boolean(errors.note)}
              />
              {errors.note ? (
                <p className="field__error" role="alert">
                  {errors.note}
                </p>
              ) : (
                <p className="field__hint">
                  {note.trim().length} karakter (minimal 10 karakter)
                </p>
              )}
            </div>

            <div className="detail-card__actions">
              <button type="submit" className="btn btn--primary btn--sm">
                Simpan Catatan
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleCancel}
              >
                Batal
              </button>
            </div>
          </form>
        ) : (
          <div className="review-box">
            {hasNote ? (
              <>
                <div className="review-box__header">
                  <h3 className="review-box__title">
                    {item.noteTitle || 'Catatan Tontonan'}
                  </h3>
                  {item.personalRating !== null && (
                    <span className="review-box__score">
                      Skor Pribadi: {item.personalRating} / 10
                    </span>
                  )}
                </div>
                {item.note && <p className="review-box__text">{item.note}</p>}
                <div className="review-box__actions">
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => onDeleteNote(item.showId)}
                  >
                    Hapus Catatan
                  </button>
                </div>
              </>
            ) : (
              <p className="review-box__empty">
                Belum ada catatan ulasan untuk tayangan ini. Klik{' '}
                <strong>Tulis Catatan</strong> untuk menambahkan ulasan pribadi.
              </p>
            )}
          </div>
        )}

        <div className="watchlist-item__footer">
          <span>
            Terakhir diperbarui: {formatDate(item.updatedAt)}
          </span>
        </div>
      </div>
    </article>
  )
}

export function WatchlistPage() {
  const {
    items,
    removeFromWatchlist,
    updateWatchlistNote,
    clearWatchlistNote,
    clearWatchlist,
  } = useWatchlist()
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
            Kelola daftar tontonan, status progres, skor pribadi, dan catatan ulasan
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
          <div
            className="watchlist-filters"
            role="group"
            aria-label="Filter status watchlist"
          >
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
                <WatchlistCard
                  key={item.showId}
                  item={item}
                  onUpdateNote={updateWatchlistNote}
                  onDeleteNote={clearWatchlistNote}
                  onRemoveShow={removeFromWatchlist}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
