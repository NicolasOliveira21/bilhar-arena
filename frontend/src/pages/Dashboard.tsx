import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import RankingTable from '../components/RankingTable'
import MatchCard from '../components/MatchCard'
import AresNarration from '../components/AresNarration'
import { rankingsAPI, matchesAPI } from '../services/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const [rankingData, setRankingData] = useState<any[]>([])
  const [recentMatches, setRecentMatches] = useState<any[]>([])
  const [loadingRanking, setLoadingRanking] = useState(true)
  const [loadingMatches, setLoadingMatches] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { setUser(null) }
    }
  }, [])

  useEffect(() => {
    async function fetchData() {
      try {
        const [rankingRes, matchesRes] = await Promise.all([
          rankingsAPI.get('GERAL').catch(() => ({ data: [] })),
          matchesAPI.list({ limit: '5', sort: 'recent' }).catch(() => ({ data: [] })),
        ])
        const rankData = (rankingRes.data || []).map((e: any, i: number) => ({
          position: e.position || i + 1,
          playerId: e.playerId,
          playerName: e.nickname || 'Jogador',
          points: e.points || 0,
          matchesPlayed: e.matches || 0,
          wins: e.wins || 0,
          losses: e.losses || 0,
          winRate: e.wins && e.losses ? Math.round((e.wins / (e.wins + e.losses)) * 100) : 0,
          lastResult: e.streaks > 0 ? 'V' : e.streaks < 0 ? 'D' : '-',
        }))
        setRankingData(rankData)
        setRecentMatches(Array.isArray(matchesRes.data) ? matchesRes.data : [])
      } catch {
        setRankingData([])
        setRecentMatches([])
      } finally {
        setLoadingRanking(false)
        setLoadingMatches(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl glass border border-border p-8 md:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-neon/5 via-transparent to-neon3/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-neon3/5 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon/10 border border-neon/20 text-neon text-xs font-title tracking-wider mb-4">
              <span className="w-2 h-2 bg-neon rounded-full animate-pulse-neon" />
              Plataforma Brasileira de Sinuca
            </div>
            <h1 className="font-title text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4">
              <span className="text-neon">BILHAR</span>{' '}
              <span className="text-neon2">ARENA</span>
            </h1>
            <p className="font-body text-lg text-text/80 max-w-xl mx-auto lg:mx-0">
              Gerencie partidas, acompanhe rankings em tempo real, desafie outros jogadores
              e tenha a narração inteligente do <span className="text-neon3 font-semibold">Ares</span>.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-6 justify-center lg:justify-start">
              <NeonButton variant="neon" size="lg" onClick={() => navigate('/new-match')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Nova Partida
              </NeonButton>
              <Link to="/ranking">
                <NeonButton variant="neon2" size="lg">Ver Ranking</NeonButton>
              </Link>
              {!user && (
                <Link to="/register">
                  <NeonButton variant="neon3" size="lg">Cadastre-se</NeonButton>
                </Link>
              )}
            </div>
          </div>

          {/* Stats Counter */}
          <div className="flex-shrink-0 grid grid-cols-2 gap-4">
            <GlassCard className="text-center p-5 min-w-[130px]">
              <p className="text-3xl font-mono font-bold text-neon">{rankingData.length}</p>
              <p className="text-xs text-muted font-title tracking-wider mt-1">Jogadores</p>
            </GlassCard>
            <GlassCard className="text-center p-5 min-w-[130px]">
              <p className="text-3xl font-mono font-bold text-neon2">{recentMatches.length}</p>
              <p className="text-xs text-muted font-title tracking-wider mt-1">Partidas</p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Ranking Preview */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-lg text-neon tracking-wider">
              <span className="text-muted">// </span>RANKING GERAL
            </h2>
            <Link
              to="/ranking"
              className="text-sm text-neon2 font-body hover:underline"
            >
              Ver completo &rarr;
            </Link>
          </div>
          <GlassCard className="p-0 overflow-hidden">
            <RankingTable
              data={rankingData.slice(0, 10)}
              type="GERAL"
              loading={loadingRanking}
            />
          </GlassCard>
        </div>

        {/* Ares Narration + Quick Actions */}
        <div className="space-y-6">
          <AresNarration personality="entusiasta" />

          {/* Quick Actions */}
          <GlassCard glow="neon" className="space-y-4">
            <h3 className="font-title text-xs text-neon tracking-wider uppercase">Ações Rápidas</h3>
            <div className="space-y-2">
              <NeonButton variant="neon" block onClick={() => navigate('/new-match')}>
                Nova Partida
              </NeonButton>
              <NeonButton variant="neon2" block onClick={() => navigate('/players')}>
                Jogadores
              </NeonButton>
              <NeonButton variant="neon3" block onClick={() => navigate('/tournaments')}>
                Torneios
              </NeonButton>
              <NeonButton variant="neon4" block onClick={() => navigate('/achievements')}>
                Conquistas
              </NeonButton>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Últimas Partidas */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-title text-lg text-neon2 tracking-wider">
            <span className="text-muted">// </span>ÚLTIMAS PARTIDAS
          </h2>
          <Link
            to="/players"
            className="text-sm text-neon font-body hover:underline"
          >
            Ver todos os jogadores &rarr;
          </Link>
        </div>

        {loadingMatches ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-border rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : recentMatches.length === 0 ? (
          <GlassCard className="text-center py-12">
            <div className="text-4xl mb-4">🎱</div>
            <h3 className="font-title text-lg text-text mb-2">Nenhuma partida ainda</h3>
            <p className="text-muted font-body mb-6">Seja o primeiro a criar uma partida!</p>
            <NeonButton variant="neon" onClick={() => navigate('/new-match')}>
              Criar Primeira Partida
            </NeonButton>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {recentMatches.map((match: any) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard glow="neon" hover className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-neon/10 border border-neon/20 flex items-center justify-center">
            <span className="text-2xl">🎯</span>
          </div>
          <h3 className="font-title text-sm text-neon tracking-wider mb-2">Partidas em Tempo Real</h3>
          <p className="text-sm text-muted font-body">Placar ao vivo, eventos e narração do Ares a cada jogada.</p>
        </GlassCard>

        <GlassCard glow="neon2" hover className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-neon2/10 border border-neon2/20 flex items-center justify-center">
            <span className="text-2xl">🏆</span>
          </div>
          <h3 className="font-title text-sm text-neon2 tracking-wider mb-2">Ranking Competitivo</h3>
          <p className="text-sm text-muted font-body">Ranking geral, mensal e de torneios para todos os jogadores.</p>
        </GlassCard>

        <GlassCard glow="neon3" hover className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-neon3/10 border border-neon3/20 flex items-center justify-center">
            <span className="text-2xl">🤖</span>
          </div>
          <h3 className="font-title text-sm text-neon3 tracking-wider mb-2">Narração Inteligente</h3>
          <p className="text-sm text-muted font-body">O Ares comenta cada jogada com personalidade única.</p>
        </GlassCard>
      </section>
    </div>
  )
}
