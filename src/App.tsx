import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MainLayout } from './components/MainLayout'
import { WatchlistProvider } from './context/WatchlistContext'
import { AboutPage } from './pages/AboutPage'
import { ExplorePage } from './pages/ExplorePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ShowDetailPage } from './pages/ShowDetailPage'
import { WatchlistPage } from './pages/WatchlistPage'

function App() {
  return (
    <WatchlistProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<ExplorePage />} />
            <Route path="/shows/:id" element={<ShowDetailPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WatchlistProvider>
  )
}

export default App
