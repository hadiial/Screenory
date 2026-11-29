import { useState } from 'react'

export interface PosterImageProps {
  src: string | null | undefined
  title: string
  className?: string
  loading?: 'lazy' | 'eager'
}

function getInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return 'SC'
  }
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export function PosterImage({
  src,
  title,
  className,
  loading = 'lazy',
}: PosterImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const resolvedSrc = src?.trim() || null
  const showFallback = !resolvedSrc || failedSrc === resolvedSrc

  if (showFallback) {
    return (
      <div
        className="poster-fallback"
        role="img"
        aria-label={`Poster ${title} tidak tersedia`}
      >
        <span className="poster-fallback__badge" aria-hidden="true">
          {getInitials(title)}
        </span>
        <span className="poster-fallback__title">{title}</span>
        <span className="poster-fallback__hint">Poster tidak tersedia</span>
      </div>
    )
  }

  return (
    <img
      src={resolvedSrc}
      alt={`Poster ${title}`}
      className={className}
      loading={loading}
      onError={() => setFailedSrc(resolvedSrc)}
    />
  )
}
