import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import NeonButton from './NeonButton'

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState<{ nickname: string; name?: string } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { setUser(null) }
    }
  }, [location])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/login')
  }

  const navLinks = [
    { to: '/', label: 'Dashboard' },
    { to: '/players', label: 'Jogadores' },
    { to: '/ranking', label: 'Ranking' },
    { to: '/new-match', label: 'Nova Partida' },
    { to: '/tournaments', label: 'Torneios' },
    { to: '/rulesets', label: 'Regras' },
    { to: '/sponsors', label: 'Patrocinadores' },
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen flex flex-col scanline">
      {/* Header */}
      <header className="glass border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon to-neon2 flex items-center justify-center font-title font-bold text-lg text-bg shadow-neon group-hover:shadow-neon2 transition-shadow">
                BA
              </div>
              <div>
                <h1 className="font-title text-lg font-bold text-neon tracking-wider">
                  BILHAR <span className="text-neon2">ARENA</span>
                </h1>
                <p className="text-[10px] text-muted font-body -mt-1 tracking-[0.2em] uppercase">
                  Sinuca &amp; Bilhar
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded-lg text-sm font-body font-semibold transition-all duration-200 ${
                    isActive(link.to)
                      ? 'text-neon bg-neon/10 neon-border'
                      : 'text-muted hover:text-text hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Auth / User */}
            <div className="flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <Link
                    to="/settings"
                    className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg glass text-sm text-text hover:border-neon/30 transition-colors"
                  >
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-neon3 to-neon2 flex items-center justify-center text-xs font-bold text-bg">
                      {user.nickname?.[0] || '?'}
                    </span>
                    <span className="font-body">{user.nickname}</span>
                  </Link>
                  <NeonButton variant="danger" size="sm" onClick={handleLogout}>
                    Sair
                  </NeonButton>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login">
                    <NeonButton variant="neon" size="sm">Entrar</NeonButton>
                  </Link>
                  <Link to="/register" className="hidden sm:block">
                    <NeonButton variant="neon2" size="sm">Cadastrar</NeonButton>
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden p-2 rounded-lg glass text-muted hover:text-text"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {menuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <nav className="md:hidden glass border-t border-border animate-slide-up">
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-sm font-body font-semibold transition-colors ${
                    isActive(link.to)
                      ? 'text-neon bg-neon/10'
                      : 'text-muted hover:text-text hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="flex gap-2 pt-2 border-t border-border">
                  <Link to="/login" className="flex-1" onClick={() => setMenuOpen(false)}>
                    <NeonButton variant="neon" size="sm" block>Entrar</NeonButton>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMenuOpen(false)}>
                    <NeonButton variant="neon2" size="sm" block>Cadastrar</NeonButton>
                  </Link>
                </div>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="glass border-t border-border py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon to-neon2 flex items-center justify-center font-title font-bold text-xs text-bg">
                BA
              </div>
              <div>
                <p className="font-title text-sm text-neon tracking-wider">BILHAR ARENA</p>
                <p className="text-xs text-muted">&copy; {new Date().getFullYear()} — Todos os direitos reservados</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted">
              <Link to="/ranking" className="hover:text-neon transition-colors">Ranking</Link>
              <Link to="/players" className="hover:text-neon2 transition-colors">Jogadores</Link>
              <Link to="/tournaments" className="hover:text-neon3 transition-colors">Torneios</Link>
              <Link to="/rulesets" className="hover:text-neon4 transition-colors">Regras</Link>
            </div>
          </div>
          <div className="mt-6 text-center text-xs text-muted/50 font-mono">
            <span className="text-neon/50">&lt;</span> feito com
            <span className="text-danger"> &#9829; </span>
            para a comunidade de sinuca
            <span className="text-neon/50"> /&gt;</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
