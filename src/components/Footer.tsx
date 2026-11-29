import { Link } from 'react-router-dom'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          <span className="footer__identity">
            Salman Hadi Al Ghifari
          </span>{' '}
          &middot; Screenory &copy; {currentYear}
        </div>

        <div className="footer__links">
          <Link to="/">Explore</Link>
          <Link to="/watchlist">Watchlist</Link>
          <Link to="/about">About</Link>
          <a
            href="https://www.tvmaze.com/api"
            target="_blank"
            rel="noreferrer"
          >
            TVMaze API
          </a>
        </div>
      </div>
    </footer>
  )
}
