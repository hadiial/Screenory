import { Link } from 'react-router-dom'

export function AboutPage() {
  return (
    <section>
      <div className="page-header">
        <div>
          <span className="page-header__eyebrow">Tentang Aplikasi</span>
          <h1 className="page-header__title">Screenory</h1>
          <p className="page-header__subtitle">
            Aplikasi katalog serial TV dan pengelola watchlist pribadi berbasis React,
            TypeScript, React Router, dan TVMaze Public API.
          </p>
        </div>

        <Link to="/" className="btn btn--primary">
          Mulai Eksplorasi
        </Link>
      </div>

      <div className="about-grid">
        <article className="info-card">
          <h2 className="info-card__title">Fitur Utama</h2>
          <ul className="info-list">
            <li>Eksplorasi katalog tayangan dengan pencarian, filter genre, status, dan pengurutan.</li>
            <li>Halaman detail tayangan lengkap dengan rating, jadwal, jaringan, dan ringkasan.</li>
            <li>Watchlist global menggunakan Context API yang tersinkronisasi ke <code>localStorage</code>.</li>
            <li>Catatan ulasan, rating pribadi, dan status progres tontonan secara langsung.</li>
          </ul>
        </article>

        <article className="info-card">
          <h2 className="info-card__title">Arsitektur &amp; Teknologi</h2>
          <ul className="info-list">
            <li>React 19 + TypeScript + Vite untuk pengembangan SPA yang cepat dan aman tipe.</li>
            <li>React Router DOM dengan nested layout menggunakan <code>Outlet</code>.</li>
            <li>Pemisahan lapisan <code>types</code>, <code>services</code>, <code>hooks</code>, <code>context</code>, <code>components</code>, dan <code>pages</code>.</li>
            <li>Sumber data publik dari TVMaze API tanpa memerlukan API key.</li>
          </ul>
        </article>

        <article className="info-card">
          <h2 className="info-card__title">Identitas Pengembang</h2>
          <p className="info-card__text">
            <strong>Salman Hadi Al Ghifari</strong>
            <br />
            NIM: 1247050065
            <br />
            Mata Kuliah: Pengembangan Aplikasi Web
          </p>
        </article>
      </div>
    </section>
  )
}
