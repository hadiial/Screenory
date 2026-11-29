import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusState } from '../components/StatusState'
import { useWatchlist } from '../context/WatchlistContext'
import { useShowDetail } from '../hooks/useShowDetail'
import type { Show, WatchlistNote, WatchStatus } from '../types/show'
import { formatDate } from '../utils/date'

interface ReviewFormErrors {
  noteTitle?: string
  note?: string
  personalRating?: string
}

function stripHtmlTags(html: string | null): string {
  if (!html) {
    return 'Ringkasan untuk tayangan ini belum tersedia.'
  }

  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function validateReviewForm(
  noteTitle: string,
  note: string,
  ratingInput: string,
): ReviewFormErrors {
  const errors: ReviewFormErrors = {}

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

interface ReviewNoteFormProps {
  show: Show
  savedItem: WatchlistNote | undefined
  onSave: (payload: {
    status: WatchStatus
    noteTitle: string
    note: string
    personalRating: number
  }) => void
  onDeleteNote: () => void
}

function ReviewNoteForm({
  show,
  savedItem,
  onSave,
  onDeleteNote,
}: ReviewNoteFormProps) {
  const [noteTitle, setNoteTitle] = useState(savedItem?.noteTitle ?? '')
  const [note, setNote] = useState(savedItem?.note ?? '')
  const [ratingInput, setRatingInput] = useState(
    savedItem?.personalRating !== null && savedItem?.personalRating !== undefined
      ? String(savedItem.personalRating)
      : '',
  )
  const [status, setStatus] = useState<WatchStatus>(
    savedItem?.status ?? 'watching',
  )
  const [errors, setErrors] = useState<ReviewFormErrors>({})
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const hasSavedNote = Boolean(
    savedItem &&
      (savedItem.noteTitle.trim() !== '' ||
        savedItem.note.trim() !== '' ||
        savedItem.personalRating !== null),
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateReviewForm(noteTitle, note, ratingInput)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSuccessMessage(null)
      return
    }

    onSave({
      status,
      noteTitle: noteTitle.trim(),
      note: note.trim(),
      personalRating: Number(ratingInput),
    })

    setErrors({})
    setSuccessMessage(
      `Catatan untuk "${show.name}" berhasil disimpan ke watchlist.`,
    )
  }

  const handleClearNote = () => {
    onDeleteNote()
    setNoteTitle('')
    setNote('')
    setRatingInput('')
    setErrors({})
    setSuccessMessage('Catatan ulasan berhasil dihapus.')
  }

  return (
    <section className="panel" aria-label="Form catatan dan ulasan pribadi">
      <h2 className="panel__title">
        {hasSavedNote
          ? 'Perbarui Catatan & Ulasan Pribadi'
          : 'Tambah Catatan & Ulasan Tontonan'}
      </h2>
      <p className="panel__subtitle">
        {savedItem
          ? 'Catatan Anda otomatis tersimpan pada koleksi Watchlist.'
          : 'Menyimpan catatan akan otomatis menambahkan tayangan ini ke Watchlist Anda.'}
      </p>

      {successMessage && (
        <div className="form-feedback form-feedback--success" role="status">
          {successMessage}
        </div>
      )}

      <form className="review-form" onSubmit={handleSubmit} noValidate>
        <div className="review-form__row">
          <div className="field">
            <label htmlFor="review-title" className="field__label">
              Judul Catatan <span className="field__required">*</span>
            </label>
            <input
              id="review-title"
              type="text"
              className={`field__input ${
                errors.noteTitle ? 'field__input--error' : ''
              }`}
              placeholder="Contoh: Alur cerita sangat menegangkan"
              value={noteTitle}
              onChange={(event) => {
                setNoteTitle(event.target.value)
                if (errors.noteTitle) {
                  setErrors((prev) => ({ ...prev, noteTitle: undefined }))
                }
                setSuccessMessage(null)
              }}
              aria-invalid={Boolean(errors.noteTitle)}
              aria-describedby={
                errors.noteTitle ? 'review-title-error' : undefined
              }
            />
            {errors.noteTitle && (
              <p id="review-title-error" className="field__error" role="alert">
                {errors.noteTitle}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="review-score" className="field__label">
              Skor (1–10) <span className="field__required">*</span>
            </label>
            <input
              id="review-score"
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
                  setErrors((prev) => ({ ...prev, personalRating: undefined }))
                }
                setSuccessMessage(null)
              }}
              aria-invalid={Boolean(errors.personalRating)}
              aria-describedby={
                errors.personalRating ? 'review-score-error' : undefined
              }
            />
            {errors.personalRating && (
              <p id="review-score-error" className="field__error" role="alert">
                {errors.personalRating}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="review-status" className="field__label">
              Status Menonton
            </label>
            <select
              id="review-status"
              className="field__select"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as WatchStatus)
                setSuccessMessage(null)
              }}
            >
              <option value="plan_to_watch">Plan to Watch</option>
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
              <option value="dropped">Dropped</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="review-body" className="field__label">
            Isi Ulasan <span className="field__required">*</span>
          </label>
          <textarea
            id="review-body"
            className={`field__textarea ${
              errors.note ? 'field__input--error' : ''
            }`}
            placeholder="Tulis ulasan, kesan karakter, atau catatan episode (minimal 10 karakter)..."
            value={note}
            onChange={(event) => {
              setNote(event.target.value)
              if (errors.note) {
                setErrors((prev) => ({ ...prev, note: undefined }))
              }
              setSuccessMessage(null)
            }}
            aria-invalid={Boolean(errors.note)}
            aria-describedby={
              errors.note ? 'review-body-error' : 'review-body-hint'
            }
          />
          {errors.note ? (
            <p id="review-body-error" className="field__error" role="alert">
              {errors.note}
            </p>
          ) : (
            <p id="review-body-hint" className="field__hint">
              {note.trim().length} karakter (minimal 10 karakter)
            </p>
          )}
        </div>

        <div className="detail-card__actions">
          <button type="submit" className="btn btn--primary">
            {hasSavedNote ? 'Simpan Perubahan Catatan' : 'Simpan Catatan'}
          </button>

          {hasSavedNote && (
            <button
              type="button"
              className="btn btn--danger"
              onClick={handleClearNote}
            >
              Hapus Catatan
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

export function ShowDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: show, loading, error, isEmpty, refetch } = useShowDetail(id)
  const {
    addToWatchlist,
    removeFromWatchlist,
    clearWatchlistNote,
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
                    {formatDate(show.premiered, 'Tidak diketahui')}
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

          <ReviewNoteForm
            key={`${show.id}-${savedItem ? 'saved' : 'new'}`}
            show={show}
            savedItem={savedItem}
            onSave={(payload) => addToWatchlist(show, payload)}
            onDeleteNote={() => clearWatchlistNote(show.id)}
          />
        </>
      )}
    </section>
  )
}
