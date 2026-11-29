import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useWatchlist } from '../context/WatchlistContext'

export function Navbar() {
  const { items } = useWatchlist()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'navbar__link navbar__link--active' : 'navbar__link'

  const closeMenu = () => setIsMobileMenuOpen(false)

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__top">
          <div className="navbar__brand-group">
            <Link
              to="/"
              className="navbar__brand"
              aria-label="Beranda Screenory"
              onClick={closeMenu}
            >
              <span className="navbar__logo" aria-hidden="true">
                S
              </span>
              <span>Screenory</span>
            </Link>
            <span className="navbar__identity">
              Salman Hadi Al Ghifari - NIM 1247050065
            </span>
          </div>

          <button
            type="button"
            className="navbar__toggle"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="primary-navigation"
            aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            <span className="navbar__toggle-bar" aria-hidden="true" />
            <span className="navbar__toggle-bar" aria-hidden="true" />
            <span className="navbar__toggle-bar" aria-hidden="true" />
          </button>
        </div>

        <nav
          id="primary-navigation"
          className={`navbar__links ${
            isMobileMenuOpen ? 'navbar__links--open' : ''
          }`}
          aria-label="Navigasi utama"
        >
          <NavLink to="/" end className={getLinkClass} onClick={closeMenu}>
            Explore
          </NavLink>
          <NavLink to="/watchlist" className={getLinkClass} onClick={closeMenu}>
            <span>Watchlist</span>
            <span
              className="navbar__badge"
              aria-label={`${items.length} tayangan di watchlist`}
            >
              {items.length}
            </span>
          </NavLink>
          <NavLink to="/about" className={getLinkClass} onClick={closeMenu}>
            About
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
