# Screenory

Aplikasi web katalog serial TV dan pengelola watchlist pribadi berbasis **React**, **TypeScript**, **React Router**, dan **Vite** dengan integrasi **TVMaze Public API**.

## Identitas

- **Nama**: Salman Hadi Al Ghifari
- **NIM**: 1247050065
- **Mata Kuliah**: Pengembangan Aplikasi Web

## Deskripsi Aplikasi

**Screenory** memungkinkan pengguna menjelajahi daftar serial TV secara responsif di desktop, tablet, maupun mobile, menyaring tayangan berdasarkan kata kunci, genre, status penayangan, dan pengurutan, melihat detail informasi serial, serta menyimpan koleksi watchlist lengkap dengan catatan ulasan dan skor pribadi yang tersimpan otomatis di `localStorage`.

## Fitur Utama

- **Eksplorasi Katalog (`/`)**: Pencarian judul, filter genre dan status tayang, pengurutan (`rating-desc`, `title-asc`, `newest`), tombol reset filter, serta paginasi katalog.
- **Detail Tayangan (`/shows/:id`)**: Informasi lengkap serial (poster dengan fallback otomatis, rating, status, genre, jadwal, jaringan/platform, tanggal tayang perdana format `DD/MM/YYYY`, ringkasan) serta form terkontrol untuk menambah/memperbarui catatan ulasan pribadi dengan validasi input.
- **Watchlist & Catatan Lokal (`/watchlist`)**: Daftar tayangan tersimpan beserta status progres (`Plan to Watch`, `Watching`, `Completed`, `Dropped`), skor pribadi, fitur tulis/edit/hapus catatan, hapus item, filter status, dan *empty state*.
- **Tentang Aplikasi (`/about`) & Halaman 404 (`*`)**: Informasi aplikasi dan penanganan rute yang tidak ditemukan.
- **Responsif & Bebas Broken Image**: Mendukung menu navigasi mobile berbasis `useState` dan komponen `PosterImage` dengan fallback rapi saat gambar API bernilai `null` atau gagal dimuat.

## Arsitektur & Konsep Teknis

### 1. React Router
Routing *client-side* dikonfigurasi di `src/App.tsx` menggunakan `BrowserRouter`, `Routes`, dan `Route` bersarang di dalam `MainLayout` (`<Outlet />`):
- `/` — `ExplorePage`
- `/shows/:id` — `ShowDetailPage` (membaca parameter dinamis via `useParams`)
- `/watchlist` — `WatchlistPage`
- `/about` — `AboutPage`
- `*` — `NotFoundPage`

Navigasi menggunakan `NavLink` dan `Link` tanpa *reload* halaman penuh.

### 2. State Management
Aplikasi menerapkan lima kategori *state* secara terstruktur:
- **Local State (`useState`)**: Mengelola state UI lokal seperti toggle menu navigasi mobile di `Navbar`, status fallback gambar di `PosterImage`, filter tab status watchlist dan mode edit per kartu di `WatchlistPage`.
- **Global State (Context API)**: `WatchlistContext` (`src/context/WatchlistContext.tsx`) membagikan daftar watchlist, catatan ulasan, dan aksi (`addToWatchlist`, `removeFromWatchlist`, `updateWatchlistNote`, `clearWatchlistNote`, `clearWatchlist`) ke seluruh komponen serta menyinkronkannya ke `localStorage` dengan key `"screenory_watchlist_v1"`.
- **Server State**: Dikelola melalui custom hooks (`useShows` dan `useShowDetail`) yang menangani `data`, `loading`, `error`, `isEmpty`, `refetch`, serta pembatalan request dengan `AbortController`.
- **URL State (`useSearchParams`)**: `ExplorePage` menyimpan parameter `?q=`, `?genre=`, `?status=`, `?sort=`, dan `?page=` di URL agar hasil pencarian/filter dapat dibagikan dan tetap terjaga saat *refresh*.
- **Form State (Controlled Components)**: Form catatan ulasan di `ShowDetailPage` dan mode edit catatan di `WatchlistPage` dikontrol penuh oleh React state dengan validasi input (judul catatan wajib diisi, isi ulasan minimal 10 karakter, skor 1–10) serta pesan error di bawah setiap field.

### 3. Integrasi TVMaze API
Lapisan layanan di `src/services/showsApi.ts` mengambil data dari **TVMaze Public API** tanpa API key:
- `GET https://api.tvmaze.com/shows` (`fetchShows`)
- `GET https://api.tvmaze.com/shows/:id` (`fetchShowById`)

Dilengkapi kelas error khusus `ShowsApiError`, validasi ID, penanganan `AbortError`, gangguan jaringan, status HTTP (termasuk 404), dan validasi JSON.

### 4. Custom Hooks
- **`useShows`** (`src/hooks/useShows.ts`): Mengambil daftar tayangan dari TVMaze API dan mengekspos `data`, `loading`, `error`, `isEmpty`, dan `refetch`.
- **`useShowDetail`** (`src/hooks/useShowDetail.ts`): Mengambil detail satu tayangan berdasarkan `id` dengan penanganan `AbortController` dan `refetch`.

## Struktur Folder Proyek

```text
Screenory/
├── index.html
├── package.json
├── eslint.config.js
├── tsconfig.json
├── tsconfig.app.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── components/
    │   ├── FilterToolbar.tsx
    │   ├── Footer.tsx
    │   ├── MainLayout.tsx
    │   ├── Navbar.tsx
    │   ├── Pagination.tsx
    │   ├── PosterImage.tsx
    │   ├── ShowCard.tsx
    │   └── StatusState.tsx
    ├── context/
    │   └── WatchlistContext.tsx
    ├── hooks/
    │   ├── useShowDetail.ts
    │   └── useShows.ts
    ├── pages/
    │   ├── AboutPage.tsx
    │   ├── ExplorePage.tsx
    │   ├── NotFoundPage.tsx
    │   ├── ShowDetailPage.tsx
    │   └── WatchlistPage.tsx
    ├── services/
    │   └── showsApi.ts
    ├── styles/
    │   └── screenory.css
    ├── types/
    │   └── show.ts
    └── utils/
        └── date.ts
```

## Menjalankan Proyek

```bash
# Install dependencies
npm install

# Menjalankan server development
npm run dev

# Pemeriksaan ESLint
npm run lint

# Type-check & build produksi
npm run build

# Preview hasil build produksi
npm run preview
```
