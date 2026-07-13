import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { publicAPI } from '../services/api'
import CurrentMatchWidget from '../components/tv/CurrentMatchWidget'
import NextMatchWidget from '../components/tv/NextMatchWidget'
import BracketViewer from '../components/tv/BracketViewer'
import RankingWidget from '../components/tv/RankingWidget'
import SponsorCarousel from '../components/tv/SponsorCarousel'
import ChampionScreen from '../components/tv/ChampionScreen'
import QRCodeComponent from '../components/tv/QRCodeComponent'

const SCREEN_INTERVAL = 10000 // 10 seconds per screen
const POLL_INTERVAL = 5000 // 5 seconds polling
const CHAMPION_TIMEOUT = 30000 // 30 seconds on champion screen

type ScreenType = 'current-match' | 'next-match' | 'bracket' | 'ranking' | 'sponsors' | 'qr' | 'champion'

const SCREEN_SEQUENCE: ScreenType[] = [
  'current-match',
  'next-match',
  'bracket',
  'ranking',
  'sponsors',
  'qr',
]

interface TVData {
  tournamentId?: string
  tournamentName?: string
  status?: string
  currentTime?: string
  round?: string
  currentMatch?: {
    playerA?: string
    playerB?: string
    playerAScore?: string
    playerBScore?: string
    roundName?: string
    finished?: boolean
    winner?: string
  } | null
  nextMatch?: {
    playerA?: string
    playerB?: string
    roundName?: string
  } | null
  rankingTop5?: Array<{
    nickname?: string
    city?: string
    points?: number
    wins?: number
    losses?: number
  }> | null
  bracket?: {
    rounds?: Record<string, any[]>
    totalRounds?: number
  } | null
  sponsors?: Array<{
    id?: string
    name?: string
    logo?: string
    website?: string
  }> | null
  champion?: string
}

export default function TVPage() {
  const [searchParams] = useSearchParams()
  const tournamentIdParam = searchParams.get('tournamentId')

  const [data, setData] = useState<TVData>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('current-match')
  const [fadeIn, setFadeIn] = useState(true)
  const [tournamentId, setTournamentId] = useState<string | null>(tournamentIdParam)

  // Clock
  const [clock, setClock] = useState('')
  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      setClock(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
    }
    updateClock()
    const timer = setInterval(updateClock, 1000)
    return () => clearInterval(timer)
  }, [])

  // Load active tournament if no ID provided
  useEffect(() => {
    if (tournamentIdParam) return
    publicAPI.getActiveTournament().then((res) => {
      if (res.data?.id) {
        setTournamentId(res.data.id)
      }
    }).catch(() => {})
  }, [tournamentIdParam])

  // Poll TV data
  useEffect(() => {
    if (!tournamentId) return

    const fetchData = () => {
      publicAPI.getTVData(tournamentId!).then((res) => {
        setData(res.data)
        setError(null)
      }).catch((err) => {
        setError('Erro ao carregar dados')
        console.error(err)
      }).finally(() => {
        setLoading(false)
      })
    }

    fetchData()
    const interval = setInterval(fetchData, POLL_INTERVAL)
    return () => clearInterval(interval)
  }, [tournamentId])

  // Screen rotation
  const championTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const getScreenSequence = useCallback((): ScreenType[] => {
    if (data.status === 'FINISHED' && data.champion) {
      return ['champion']
    }
    return SCREEN_SEQUENCE
  }, [data.status, data.champion])

  useEffect(() => {
    const sequence = getScreenSequence()
    if (sequence.length === 0) return

    const rotate = () => {
      setFadeIn(false)
      setTimeout(() => {
        setCurrentScreen((prev) => {
          const idx = sequence.indexOf(prev)
          // If champion screen, stay on it (handled by timeout)
          if (prev === 'champion') return prev
          const nextIdx = (idx + 1) % sequence.length
          return sequence[nextIdx]
        })
        setFadeIn(true)
      }, 500)
    }

    // If champion mode, let the champion screen handle its own timeout
    if (currentScreen === 'champion') return

    const timer = setInterval(rotate, SCREEN_INTERVAL)
    return () => clearInterval(timer)
  }, [getScreenSequence, currentScreen])

  // Handle champion timeout - return to normal rotation
  const handleChampionTimeout = useCallback(() => {
    setCurrentScreen('current-match')
    setFadeIn(true)
  }, [])

  // Detect champion mode change
  useEffect(() => {
    if (data.status === 'FINISHED' && data.champion) {
      setCurrentScreen('champion')
    }
  }, [data.status, data.champion])

  // Loading state
  if (loading && !tournamentId) {
    return (
      <div className="h-screen w-screen bg-bg flex items-center justify-center">
        <div className="text-4xl font-title text-neon animate-pulse-neon">BILHAR ARENA</div>
      </div>
    )
  }

  // No tournament
  if (!tournamentId) {
    return (
      <div className="h-screen w-screen bg-bg flex flex-col items-center justify-center gap-8">
        <div className="text-6xl font-title text-neon mb-4">BILHAR ARENA</div>
        <div className="text-3xl text-muted">Nenhum torneio ativo</div>
        <div className="text-xl text-muted">Inicie um torneio no painel administrativo</div>
      </div>
    )
  }

  // Error state
  if (error && data && Object.keys(data).length === 0) {
    return (
      <div className="h-screen w-screen bg-bg flex items-center justify-center">
        <div className="text-3xl text-danger">{error}</div>
      </div>
    )
  }

  const showScreen = (screen: ScreenType) => {
    switch (screen) {
      case 'current-match':
        return <CurrentMatchWidget match={data.currentMatch || null} tournamentName={data.tournamentName} />
      case 'next-match':
        return <NextMatchWidget match={data.nextMatch || null} />
      case 'bracket':
        return <BracketViewer bracket={data.bracket || null} />
      case 'ranking':
        return <RankingWidget ranking={data.rankingTop5 || null} />
      case 'sponsors':
        return <SponsorCarousel sponsors={data.sponsors || null} />
      case 'qr':
        return <QRCodeComponent tournamentId={tournamentId} />
      case 'champion':
        return (
          <ChampionScreen
            champion={data.champion || ''}
            tournamentName={data.tournamentName}
            sponsors={data.sponsors || null}
            onTimeout={handleChampionTimeout}
            timeout={CHAMPION_TIMEOUT}
          />
        )
      default:
        return <CurrentMatchWidget match={data.currentMatch || null} tournamentName={data.tournamentName} />
    }
  }

  // Screen indicator
  const sequence = getScreenSequence()
  const currentIdx = sequence.indexOf(currentScreen)

  return (
    <div className="h-screen w-screen bg-bg overflow-hidden flex flex-col relative"
         style={{
           backgroundImage: `
             linear-gradient(rgba(0, 255, 149, 0.03) 1px, transparent 1px),
             linear-gradient(90deg, rgba(0, 255, 149, 0.03) 1px, transparent 1px)
           `,
           backgroundSize: '60px 60px',
         }}
    >
      {/* Top bar - Tournament name + clock */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-8 py-4">
        <div className="text-2xl font-title text-neon tracking-wider uppercase">
          {data.tournamentName || 'BILHAR ARENA'}
        </div>
        <div className="flex items-center gap-4">
          {data.round && (
            <div className="text-xl text-neon2 font-body uppercase tracking-wider">
              {data.round}
            </div>
          )}
          <div className="text-2xl font-mono text-muted">{clock}</div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex items-center justify-center relative">
        <div
          className={`w-full h-full transition-opacity duration-500 ${fadeIn ? 'opacity-100' : 'opacity-0'}`}
          key={currentScreen}
        >
          {showScreen(currentScreen)}
        </div>
      </div>

      {/* Bottom screen indicator */}
      {sequence.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 z-30 flex justify-center gap-3">
          {sequence.map((screen, idx) => (
            <button
              key={screen}
              onClick={() => {
                setFadeIn(false)
                setTimeout(() => {
                  setCurrentScreen(screen)
                  setFadeIn(true)
                }, 300)
              }}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                idx === currentIdx ? 'bg-neon scale-125 w-6' : 'bg-border hover:bg-muted'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
