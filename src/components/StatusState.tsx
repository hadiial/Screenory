import type { ReactNode } from 'react'

export type StatusStateVariant = 'loading' | 'error' | 'empty'

export interface StatusStateProps {
  variant: StatusStateVariant
  title?: string
  description?: string
  onRetry?: () => void
  retryLabel?: string
  action?: ReactNode
}

const DEFAULT_TITLES: Record<StatusStateVariant, string> = {
  loading: 'Memuat data tayangan...',
  error: 'Terjadi kesalahan',
  empty: 'Belum ada data untuk ditampilkan',
}

export function StatusState({
  variant,
  title,
  description,
  onRetry,
  retryLabel = 'Coba Lagi',
  action,
}: StatusStateProps) {
  const resolvedTitle = title ?? DEFAULT_TITLES[variant]

  return (
    <section
      className={`status-state status-state--${variant}`}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'loading' ? 'polite' : 'off'}
    >
      {variant === 'loading' ? (
        <div className="status-state__spinner" aria-hidden="true" />
      ) : (
        <div className="status-state__icon" aria-hidden="true">
          {variant === 'error' ? '!' : '◎'}
        </div>
      )}

      <h2 className="status-state__title">{resolvedTitle}</h2>

      {description && (
        <p className="status-state__description">{description}</p>
      )}

      {(onRetry || action) && (
        <div className="status-state__actions">
          {onRetry && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={onRetry}
            >
              {retryLabel}
            </button>
          )}
          {action}
        </div>
      )}
    </section>
  )
}
