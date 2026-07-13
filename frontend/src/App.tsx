import { Routes, Route, Outlet } from 'react-router-dom'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import { ToastProvider } from './components/ErrorToast'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import Players from './pages/Players'
import PlayerProfile from './pages/PlayerProfile'
import PlayerEdit from './pages/PlayerEdit'
import NewMatch from './pages/NewMatch'
import LiveMatch from './pages/LiveMatch'
import Ranking from './pages/Ranking'
import Rulesets from './pages/Rulesets'
import Tournaments from './pages/Tournaments'
import TournamentDetail from './pages/TournamentDetail'
import TournamentEdit from './pages/TournamentEdit'
import Achievements from './pages/Achievements'
import Settings from './pages/Settings'
import TVPage from './pages/TVPage'
import PublicTournamentPage from './pages/PublicTournamentPage'
import SponsorsPage from './pages/SponsorsPage'

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <Routes>
          {/* TV Page - NO Layout (fullscreen, no nav, no footer) */}
          <Route path="/tv" element={<TVPage />} />

          {/* Public Tournament Page - NO Layout (standalone minimal) */}
          <Route path="/tournament/:id/public" element={<PublicTournamentPage />} />

          {/* Authenticated pages WITH Layout */}
          <Route element={<LayoutWrapper />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/players" element={<Players />} />
            <Route path="/players/:id" element={<PlayerProfile />} />
            <Route path="/players/:id/edit" element={<PlayerEdit />} />
            <Route path="/new-match" element={<NewMatch />} />
            <Route path="/matches/:id" element={<LiveMatch />} />
            <Route path="/ranking" element={<Ranking />} />
            <Route path="/rulesets" element={<Rulesets />} />
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/tournaments/:id" element={<TournamentDetail />} />
            <Route path="/tournaments/:id/edit" element={<TournamentEdit />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/sponsors" element={<SponsorsPage />} />
          </Route>
        </Routes>
      </ToastProvider>
    </ErrorBoundary>
  )
}

function LayoutWrapper() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}
