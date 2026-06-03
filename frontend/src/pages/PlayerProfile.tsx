import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import NeonInput from '../components/NeonInput'
import EditPlayerModal from '../components/EditPlayerModal'
import { playersAPI, matchesAPI, rankingsAPI } from '../services/api'

interface PlayerDTO {
  id: string
  nickname: string
  name?: string
  email?: string
  city?: string
  state?: string
  avatarUrl?: string
}

interface StatsDTO {
  avgDuration?: number
  fastestWin?: number
  longestMatch?: number
  totalBalls: number
  totalFouls: number
  pregos: number
  totalMatches: number
}

interface MatchResponse {
  id: string
  mode: string
  player1Id: string
  player1Nickname: string
  player2Id: string
  player2Nickname: string
  winnerId?: string
  winnerNickname?: string
  scores?: string
  finished: boolean
  startedAt: string
  finishedAt?: string
}

function parseScore(scores: string | undefined, playerId: string, p1Id: string): number {
  if (!scores) return 0
  const parts = scores.split('x')
  if (parts.length !== 2) return 0
  const isP1 = playerId === p1Id
  return parseInt(isP1 ? parts[0] : parts[1]) || 0
}

function formatDuration(seconds: number | undefined | null): string {
  if (!seconds && seconds !== 0) return '-'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}m ${s}s`
}

export default function PlayerProfile() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [player, setPlayer] = useState<PlayerDTO | null>(null)
  const [stats, setStats] = useState<StatsDTO | null>(null)
  const [matches, setMatches] = useState<MatchResponse[]>([])
  const [ranking, setRanking] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'stats' | 'matches'>('stats')

  // ── Edit state ──
  const [editingPlayer, setEditingPlayer] = useState(false)

  const fetchData = useCallback(async () => {
    if (!id) return
    try {
      const [playerRes, statsRes, matchesRes, rankingRes] = await Promise.all([
        playersAPI.getById(id).catch(() => ({ data: null })),
        playersAPI.getStats(id).catch(() => ({ data: null })),
        matchesAPI.getByPlayer(id).catch(() => ({ data: [] })),
        rankingsAPI.get('GERAL').catch(() => ({ data: [] })),
      ])
      setPlayer(playerRes.data)
      setStats(statsRes.data)

      const allMatches = Array.isArray(matchesRes.data) ? matchesRes.data : []
      allMatches.sort((a: any, b: any) => new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime())
      setMatches(allMatches.slice(0, 20))

      const rankData = Array.isArray(rankingRes.data) ? rankingRes.data : []
      const myRank = rankData.find((r: any) => r.playerId === id)
      setRanking(myRank || null)
    } catch {
      setPlayer(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-8 bg-border rounded w-48" />
        <div className="h-64 bg-card rounded-xl" />
      </div>
    )
  }

  if (!player) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4 text-muted font-title">?</div>
        <h2 className="font-title text-2xl text-text mb-2">Jogador não encontrado</h2>
        <p className="text-muted font-body mb-6">O jogador que você procura não existe ou foi removido.</p>
        <Link to="/players">
          <NeonButton variant="neon">Ver todos os jogadores</NeonButton>
        </Link>
      </div>
    )
  }

  // Compute stats from matches + API stats
  const finishedMatches = matches.filter(m => m.finished && m.winnerId)
  const wins = ranking?.wins || finishedMatches.filter(m => m.winnerId === id).length
  const losses = ranking?.losses || finishedMatches.filter(m => m.winnerId !== id).length
  const totalMatches = ranking?.matches || stats?.totalMatches || finishedMatches.length
  const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0
  const points = ranking?.points || 1000

  const initial = (player.nickname || '?')[0].toUpperCase()

  const tabs = [
    { key: 'stats' as const, label: 'Estatísticas' },
    { key: 'matches' as const, label: `Partidas (${matches.length})` },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header */}
      <GlassCard className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-neon/5 via-neon2/5 to-neon3/5 pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon to-neon2 flex items-center justify-center font-title font-bold text-3xl text-bg shadow-neon flex-shrink-0">
            {initial}
          </div>

          {/* ── Display ── */}
            <>
              <div className="flex-1 text-center sm:text-left">
                <h1 className="font-title text-2xl text-text">{player.nickname}</h1>
                {player.city && (
                  <p className="text-muted font-body text-sm">{player.city}{player.state ? `, ${player.state}` : ''}</p>
                )}
                {player.name && (
                  <p className="text-xs text-muted/50 mt-1 font-mono">{player.name}</p>
                )}
              </div>
              <div className="flex gap-2">
                <NeonButton variant="neon2" size="sm" onClick={() => setEditingPlayer(true)}>
                  Editar
                </NeonButton>
                <NeonButton variant="neon" size="sm" onClick={() => navigate(`/new-match?p1=${player.id}`)}>
                  Desafiar
                </NeonButton>
              </div>
            </>
        </div>
      </GlassCard>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-gold">{points}</p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Pontos (ELO)</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-neon">{wins}</p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Vitórias</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-danger">{losses}</p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Derrotas</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-neon2">{winRate}%</p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Aproveitamento</p>
        </GlassCard>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 glass rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-body font-semibold transition-all ${
              activeTab === tab.key
                ? 'bg-neon/10 text-neon'
                : 'text-muted hover:text-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Stats */}
      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard glow="neon">
            <h3 className="font-title text-xs text-neon tracking-wider uppercase mb-4">Desempenho</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Total de Partidas</span>
                <span className="font-mono text-text font-bold">{totalMatches}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Vitórias</span>
                <span className="font-mono text-neon font-bold">{wins}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Derrotas</span>
                <span className="font-mono text-danger font-bold">{losses}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Sequência atual</span>
                <span className={`font-mono font-bold ${(ranking?.streaks || 0) > 0 ? 'text-neon' : (ranking?.streaks || 0) < 0 ? 'text-danger' : 'text-muted'}`}>
                  {ranking?.streaks || 0}
                </span>
              </div>
            </div>
          </GlassCard>

          <GlassCard glow="neon2">
            <h3 className="font-title text-xs text-neon2 tracking-wider uppercase mb-4">Detalhes</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Duração média</span>
                <span className="font-mono text-neon2 font-bold">{formatDuration(stats?.avgDuration)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Vitória mais rápida</span>
                <span className="font-mono text-neon font-bold">{stats?.fastestWin ? formatDuration(stats.fastestWin) : '-'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Partida mais longa</span>
                <span className="font-mono text-neon4 font-bold">{stats?.longestMatch ? formatDuration(stats.longestMatch) : '-'}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Bolas encaçapadas</span>
                <span className="font-mono text-gold font-bold">{stats?.totalBalls || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Faltas cometidas</span>
                <span className="font-mono text-danger font-bold">{stats?.totalFouls || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted font-body">Pregos aplicados</span>
                <span className="font-mono text-neon3 font-bold">{stats?.pregos || 0}</span>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Tab: Matches */}
      {activeTab === 'matches' && (
        <div className="space-y-3">
          {matches.length === 0 ? (
            <GlassCard className="text-center py-12">
              <p className="text-muted font-body">Nenhuma partida registrada ainda.</p>
            </GlassCard>
          ) : (
            matches.map((m) => {
              const isP1 = m.player1Id === id
              const myScore = parseScore(m.scores, id!, m.player1Id)
              const opponentId = (isP1 ? m.player2Id : m.player1Id) || ''
              const theirScore = parseScore(m.scores, opponentId, isP1 ? m.player2Id : m.player1Id)
              const opponent = isP1 ? m.player2Nickname : m.player1Nickname
              const isWin = m.winnerId === id
              const isLive = !m.finished

              return (
                <Link key={m.id} to={`/matches/${m.id}`}>
                  <GlassCard hover className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        isLive ? 'bg-neon animate-pulse-neon' : isWin ? 'bg-neon' : 'bg-danger'
                      }`} />
                      <div className="min-w-0">
                        <p className="font-body font-semibold text-text truncate">
                          {isLive ? '🟢 Ao vivo' : isWin ? '✅ Vitória' : '❌ Derrota'}
                        </p>
                        <p className="text-xs text-muted font-mono truncate">
                          vs {opponent}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-mono text-2xl font-bold text-text">{myScore}</span>
                      <span className="font-title text-sm text-muted">x</span>
                      <span className="font-mono text-2xl font-bold text-muted">{theirScore}</span>
                    </div>
                    <svg className="w-4 h-4 text-muted ml-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </GlassCard>
                </Link>
              )
            })
          )}
        </div>
      )}

      {/* Edit Player Modal */}
      {editingPlayer && player && (
        <EditPlayerModal
          player={{ id: player.id, nickname: player.nickname, city: player.city }}
          onClose={() => setEditingPlayer(false)}
          onSave={() => {
            setEditingPlayer(false)
            fetchData()
          }}
        />
      )}
    </div>
  )
}
