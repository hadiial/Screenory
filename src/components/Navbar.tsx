import { Link, NavLink } from 'react-router-dom'
import { useWatchlist } from '../context/WatchlistContext'

export function Navbar() {
  const { items } = useWatchlist()

  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'navbar__link navbar__link--active' : 'navbar__link'

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand-group">
          <Link to="/" className="navbar__brand" aria-label="Beranda Screenory">
            <span className="navbar__logo" aria-hidden="true">
              S
            </span>
            <span>Screenory</span>
          </Link>
          <span className="navbar__identity">
            Salman Hadi Al Ghifari
          </span>
        </div>

        <nav className="navbar__links" aria-label="Navigasi utama">
          <NavLink to="/" end className={getLinkClass}>
            Explore
          </NavLink>
          <NavLink to="/watchlist" className={getLinkClass}>
            <span>Watchlist</span>
            <span
              className="navbar__badge"
              aria-label={`${items.length} tayangan di watchlist`}
            >
              {items.length}
            </span>
          </NavLink>
          <NavLink to="/about" className={getLinkClass}>
            About
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
