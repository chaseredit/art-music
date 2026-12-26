import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { applySeo } from './seo.js'
import ReleasesPage from './pages/Releases.jsx'
import DemoPage from './pages/Demo.jsx'
import AdminApp from './admin/AdminApp.jsx'
import DistributionPage from './pages/Distribution.jsx'
import ReleaseLink from './pages/ReleaseLink.jsx'
import MyPlaylistPage from './pages/MyPlaylist.jsx'
import { FaqPage, PrivacyPage, TermsPage } from './pages/Info.jsx'
import AuthPage from './artist/AuthPage.jsx'
import Studio from './artist/Studio.jsx'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import MusicPage from './pages/Music.jsx'
import SearchPage from './pages/Search.jsx'
import { AlbumPage, PlaylistPage, GenrePage } from './pages/Collection.jsx'
import ArtistPage from './pages/Artist.jsx'
import ArtistsPage from './pages/Artists.jsx'
import GenresPage from './pages/Genres.jsx'
import LibraryPage from './pages/Library.jsx'
import TracksPage from './pages/Tracks.jsx'
import AboutPage from './pages/About.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => applySeo(pathname), [pathname])
  return (
    <Routes>
      <Route path="admin/*" element={<AdminApp />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="music" element={<MusicPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="album/:id" element={<AlbumPage />} />
        <Route path="playlist/:id" element={<PlaylistPage />} />
        <Route path="genre/:id" element={<GenrePage />} />
        <Route path="artist/:id" element={<ArtistPage />} />
        <Route path="artists" element={<ArtistsPage />} />
        <Route path="genres" element={<GenresPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="tracks" element={<TracksPage />} />
        <Route path="label" element={<AboutPage />} />
        <Route path="about" element={<Navigate to="/label" replace />} />
        <Route path="releases" element={<ReleasesPage />} />
        <Route path="demo" element={<DemoPage />} />
        <Route path="distribution" element={<DistributionPage />} />
        <Route path="r/:id" element={<ReleaseLink />} />
        <Route path="my/:id" element={<MyPlaylistPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="signup" element={<AuthPage mode="signup" />} />
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="studio/*" element={<Studio />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
