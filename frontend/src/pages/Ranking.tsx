import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import RankingTable from '../components/RankingTable'
import { rankingsAPI } from '../services/api'

type RankType = 'GERAL' | 'MENSAL' | 'TORNEIO'

export default function Ranking() {
  const [activeType, setActiveType] = useState<RankType>('GERAL')
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchRanking() {
      setLoading(true)
      setError('')
      try {
        const res = await rankingsAPI.get(activeType)
        const raw = Array.isArray(res.data) ? res.data : []
        const mapped = raw.map((e: any, i: number) => ({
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
        setData(mapped)
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Erro ao carregar ranking.'
        setError(msg)
        setData([])
      } finally {
        setLoading(false)
      }
    }
    fetchRanking()
  }, [activeType])

  const types: { key: RankType; label: string; icon: string }[] = [
    { key: 'GERAL', label: 'Geral', icon: '🏆' },
    { key: 'MENSAL', label: 'Mensal', icon: '📅' },
    { key: 'TORNEIO', label: 'Torneio', icon: '🎯' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-title text-2xl text-neon tracking-wider">
          <span className="text-muted">// </span>RANKING
        </h1>
        <p className="text-muted font-body mt-1">
          Classificação dos jogadores por pontuação
        </p>
      </div>

      {/* Type Tabs */}
      <div className="flex items-center gap-2 p-1 glass rounded-xl w-fit">
        {types.map((type) => (
          <button
            key={type.key}
            onClick={() => setActiveType(type.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-body font-semibold transition-all ${
              activeType === type.key
                ? 'bg-neon/10 text-neon shadow-neon'
                : 'text-muted hover:text-text hover:bg-white/5'
            }`}
          >
            <span>{type.icon}</span>
            <span>{type.label}</span>
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      {!loading && data.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* 1st Place */}
          <GlassCard glow="gold" className="text-center">
            <div className="text-3xl mb-2">🥇</div>
            <p className="font-title text-sm text-gold tracking-wider">1º Lugar</p>
            <Link to={`/players/${data[0]?.playerId}`}>
              <p className="font-body text-lg font-bold text-text hover:text-gold transition-colors mt-1">
                {data[0]?.playerName}
              </p>
            </Link>
            <p className="font-mono text-gold text-xl font-bold mt-1">{data[0]?.points} pts</p>
          </GlassCard>

          {/* 2nd Place */}
          <GlassCard className="text-center">
            <div className="text-3xl mb-2">🥈</div>
            <p className="font-title text-sm text-muted tracking-wider">2º Lugar</p>
            {data[1] && (
              <>
                <Link to={`/players/${data[1]?.playerId}`}>
                  <p className="font-body text-lg font-bold text-text hover:text-text/80 transition-colors mt-1">
                    {data[1]?.playerName}
                  </p>
                </Link>
                <p className="font-mono text-text text-xl font-bold mt-1">{data[1]?.points} pts</p>
              </>
            )}
          </GlassCard>

          {/* 3rd Place */}
          <GlassCard className="text-center">
            <div className="text-3xl mb-2">🥉</div>
            <p className="font-title text-sm text-muted tracking-wider">3º Lugar</p>
            {data[2] && (
              <>
                <Link to={`/players/${data[2]?.playerId}`}>
                  <p className="font-body text-lg font-bold text-text hover:text-text/80 transition-colors mt-1">
                    {data[2]?.playerName}
                  </p>
                </Link>
                <p className="font-mono text-text text-xl font-bold mt-1">{data[2]?.points} pts</p>
              </>
            )}
          </GlassCard>
        </div>
      )}

      {/* Error State */}
      {error && (
        <GlassCard className="text-center py-8">
          <p className="text-danger font-body">{error}</p>
          <NeonButton variant="neon" size="sm" className="mt-4" onClick={() => setActiveType(activeType)}>
            Tentar novamente
          </NeonButton>
        </GlassCard>
      )}

      {/* Full Table */}
      <GlassCard className="p-0 overflow-hidden">
        <RankingTable data={data} type={activeType} loading={loading} />
      </GlassCard>

      {/* Legend */}
      <GlassCard className="text-center py-4">
        <p className="text-xs text-muted font-mono">
          <span className="text-neon">P</span> = Partidas &middot;
          <span className="text-neon">V</span> = Vitórias &middot;
          <span className="text-danger">D</span> = Derrotas &middot;
          <span className="text-text">%</span> = Aproveitamento &middot;
          <span className="text-neon">V</span>/<span className="text-danger">D</span> = Último resultado
        </p>
      </GlassCard>
    </div>
  )
}
