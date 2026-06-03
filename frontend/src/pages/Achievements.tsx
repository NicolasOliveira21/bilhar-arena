import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { playersAPI } from '../services/api'

interface Achievement {
  id: number
  name: string
  description: string
  icon?: string
  unlockedAt?: string
  rarity?: string
}

export default function Achievements() {
  const navigate = useNavigate()
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const user = localStorage.getItem('user')

  useEffect(() => {
    async function fetchData() {
      if (!user) {
        setLoading(false)
        return
      }
      try {
        const userData = JSON.parse(user)
        const res = await playersAPI.getAchievements(userData.id || 0)
        setAchievements(Array.isArray(res.data) ? res.data : [])
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Erro ao carregar conquistas.'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user])

  const rarityColors: Record<string, string> = {
    COMUM: 'border-border text-muted',
    RARO: 'border-neon2 text-neon2',
    EPICO: 'border-neon3 text-neon3',
    LENDARIO: 'border-gold text-gold',
  }

  const defaultIcons: Record<string, string> = {
    COMUM: '🎯',
    RARO: '⭐',
    EPICO: '💎',
    LENDARIO: '🏆',
  }

  if (!user) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🏅</div>
        <h2 className="font-title text-2xl text-text mb-2">Faça login para ver suas conquistas</h2>
        <p className="text-muted font-body mb-6">Suas conquistas aparecerão aqui após o login.</p>
        <NeonButton variant="neon" onClick={() => navigate('/login')}>Entrar</NeonButton>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-title text-2xl text-gold tracking-wider">
          <span className="text-muted">// </span>CONQUISTAS
        </h1>
        <p className="text-muted font-body mt-1">
          {loading ? 'Carregando...' : `${achievements.length} conquistas`}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass rounded-xl p-6 animate-pulse">
              <div className="h-4 bg-border rounded w-3/4 mb-2" />
              <div className="h-3 bg-border rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <GlassCard className="text-center py-12">
          <p className="text-danger font-body">{error}</p>
        </GlassCard>
      ) : achievements.length === 0 ? (
        <GlassCard className="text-center py-16">
          <div className="text-5xl mb-4">🏅</div>
          <h3 className="font-title text-lg text-text mb-2">Nenhuma conquista ainda</h3>
          <p className="text-muted font-body">Participe de partidas e torneios para desbloquear conquistas!</p>
          <div className="flex gap-3 justify-center mt-6">
            <NeonButton variant="neon" onClick={() => navigate('/new-match')}>Nova Partida</NeonButton>
            <NeonButton variant="neon3" onClick={() => navigate('/tournaments')}>Torneios</NeonButton>
          </div>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => {
            const rarity = ach.rarity || 'COMUM'
            const colorClass = rarityColors[rarity] || rarityColors.COMUM
            const icon = ach.icon || defaultIcons[rarity] || '🏅'

            return (
              <GlassCard
                key={ach.id}
                className={`border-l-4 ${colorClass.split(' ')[0]}`}
                glow={rarity === 'LENDARIO' ? 'gold' : rarity === 'EPICO' ? 'neon3' : rarity === 'RARO' ? 'neon2' : 'none'}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                    ach.unlockedAt ? 'bg-gradient-to-br from-gold/20 to-gold/10' : 'bg-surface opacity-40'
                  }`}>
                    {icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-body font-bold text-text">{ach.name}</h4>
                    <p className="text-xs text-muted mt-0.5">{ach.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {ach.unlockedAt ? (
                        <span className="text-[10px] font-mono text-gold/70">
                          Desbloqueado em {new Date(ach.unlockedAt).toLocaleDateString('pt-BR')}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-muted/50">Bloqueado</span>
                      )}
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${colorClass}`}>
                        {rarity}
                      </span>
                    </div>
                  </div>
                </div>
              </GlassCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
