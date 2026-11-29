import { Link } from 'react-router-dom'
import type { Show } from '../types/show'
import { formatDate } from '../utils/date'

export interface ShowCardProps {
  show: Show
  inWatchlist: boolean
  onToggleWatchlist: (show: Show) => void
}

export function ShowCard({
  show,
  inWatchlist,
  onToggleWatchlist,
}: ShowCardProps) {
  const posterUrl = show.image?.medium ?? show.image?.original ?? null
  const premieredDate = formatDate(show.premiered, 'TBA')
  const ratingLabel =
    show.rating.average !== null ? show.rating.average.toFixed(1) : 'N/A'

  return (
    <article className="show-card">
      <div className="show-card__media">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={`Poster ${show.name}`}
            className="show-card__image"
            loading="lazy"
          />
        ) : (
          <div className="show-card__placeholder">Poster tidak tersedia</div>
        )}

        <span className="show-card__status">{show.status}</span>
        <span className="show-card__rating" aria-label={`Rating ${ratingLabel}`}>
          ★ {ratingLabel}
        </span>
      </div>

      <div className="show-card__body">
        <div>
          <h3 className="show-card__title">{show.name}</h3>
          <div className="show-card__meta">
            {premieredDate}
            {show.language ? ` · ${show.language}` : ''}
          </div>
        </div>

        {show.genres.length > 0 && (
          <div className="genre-list">
            {show.genres.slice(0, 3).map((genre) => (
              <span key={genre} className="genre-chip">
                {genre}
              </span>
            ))}
          </div>
        )}

        <div className="show-card__actions">
          <Link to={`/shows/${show.id}`} className="btn btn--secondary btn--sm">
            Detail
          </Link>
          <button
            type="button"
            className={`btn btn--sm ${inWatchlist ? 'btn--saved' : 'btn--primary'}`}
            onClick={() => onToggleWatchlist(show)}
            aria-pressed={inWatchlist}
          >
            {inWatchlist ? '✓ Tersimpan' : '+ Watchlist'}
          </button>
        </div>
      </div>
    </article>
  )
}
