import { Link } from 'react-router-dom'
import { StatusState } from '../components/StatusState'

export function NotFoundPage() {
  return (
    <StatusState
      variant="empty"
      title="404 — Halaman Tidak Ditemukan"
      description="Alamat yang Anda tuju tidak tersedia di Screenory. Silakan kembali ke halaman utama atau buka watchlist Anda."
      action={
        <>
          <Link to="/" className="btn btn--primary">
            Kembali ke Explore
          </Link>
          <Link to="/watchlist" className="btn btn--secondary">
            Buka Watchlist
          </Link>
        </>
      }
    />
  )
}
