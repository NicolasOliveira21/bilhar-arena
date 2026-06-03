import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import NeonInput from '../components/NeonInput'
import { playersAPI, rulesetsAPI, matchesAPI } from '../services/api'

interface Player {
  id: string
  nickname: string
  name?: string
  city?: string
}

interface Ruleset {
  id: string
  name: string
  type?: string
}

export default function NewMatch() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedP1 = searchParams.get('p1')

  const [players, setPlayers] = useState<Player[]>([])
  const [rulesets, setRulesets] = useState<Ruleset[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [player1Id, setPlayer1Id] = useState<string>('')
  const [player2Id, setPlayer2Id] = useState<string>('')
  const [rulesetId, setRulesetId] = useState<string>('')
  const [mode, setMode] = useState<string>('COMPLETO')
  const [player1Score, setPlayer1Score] = useState<number>(0)
  const [player2Score, setPlayer2Score] = useState<number>(0)

  useEffect(() => {
    async function fetchData() {
      try {
        const [playersRes, rulesetsRes] = await Promise.all([
          playersAPI.list(),
          rulesetsAPI.list(),
        ])
        const pl = Array.isArray(playersRes.data) ? playersRes.data : []
        const rs = Array.isArray(rulesetsRes.data) ? rulesetsRes.data : []
        setPlayers(pl)
        setRulesets(rs)

        // Se veio um p1 na URL, seleciona
        if (preselectedP1 && pl.find((p: Player) => p.id === preselectedP1)) {
          setPlayer1Id(preselectedP1)
        }
      } catch {
        setPlayers([])
        setRulesets([])
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [preselectedP1])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!player1Id || !player2Id) {
      setError('Selecione ambos os jogadores.')
      return
    }
    if (player1Id === player2Id) {
      setError('Selecione dois jogadores diferentes.')
      return
    }

    setSubmitting(true)
    try {
      const payload: any = {
        player1Id,
        player2Id,
        rulesetId: rulesetId || undefined,
        mode,
      }
      if (mode === 'RAPIDO') {
        payload.player1Score = player1Score
        payload.player2Score = player2Score
      }
      const res = await matchesAPI.create(payload)
      const match = res.data
      navigate(`/matches/${match.id}`)
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Erro ao criar partida.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const getPlayerName = (id: string) => {
    if (!id) return 'Selecione...'
    const p = players.find((pl) => pl.id === id)
    return p ? p.nickname : 'Desconhecido'
  }

  const modeOptions = [
    { value: 'COMPLETO', label: 'Completo' },
    { value: 'RAPIDO', label: 'Rápido' },
  ]

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-8 bg-border rounded w-48" />
        <div className="h-96 bg-card rounded-xl" />
      </div>
    )
  }

  const vazio = players.length === 0

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-title text-2xl text-neon tracking-wider">
          <span className="text-muted">// </span>NOVA PARTIDA
        </h1>
        <p className="text-muted font-body mt-1">Configure os detalhes da partida de sinuca</p>
      </div>

      {vazio ? (
        <GlassCard className="text-center py-16">
          <p className="text-muted font-body mb-4">
            Nenhum jogador cadastrado. Adicione jogadores primeiro.
          </p>
          <NeonButton variant="neon2" onClick={() => navigate('/players')}>
            Ir para Jogadores
          </NeonButton>
        </GlassCard>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Players Selection */}
          <GlassCard glow="neon">
            <h2 className="font-title text-sm text-neon tracking-wider uppercase mb-6">
              Jogadores
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Player 1 */}
              <div className="space-y-3">
                <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
                  Jogador 1
                </label>
                <div className="relative">
                  <select
                    value={player1Id}
                    onChange={(e) => setPlayer1Id(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg text-text font-body px-4 py-3 appearance-none cursor-pointer focus:border-neon focus:shadow-[0_0_8px_rgba(0,255,149,0.2)]"
                    required
                  >
                    <option value="">Selecione...</option>
                    {players
                      .filter((p) => p.id !== player2Id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nickname}
                        </option>
                      ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Player 2 */}
              <div className="space-y-3">
                <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
                  Jogador 2
                </label>
                <div className="relative">
                  <select
                    value={player2Id}
                    onChange={(e) => setPlayer2Id(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg text-text font-body px-4 py-3 appearance-none cursor-pointer focus:border-neon2 focus:shadow-[0_0_8px_rgba(0,212,255,0.2)]"
                    required
                  >
                    <option value="">Selecione...</option>
                    {players
                      .filter((p) => p.id !== player1Id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nickname}
                        </option>
                      ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Config */}
          <GlassCard glow="neon2">
            <h2 className="font-title text-sm text-neon2 tracking-wider uppercase mb-6">
              Configurações
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mode */}
              <div className="space-y-3">
                <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
                  Modo de Jogo
                </label>
                <div className="flex flex-wrap gap-2">
                  {modeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setMode(opt.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-body font-semibold border transition-all ${
                        mode === opt.value
                          ? 'bg-neon2/10 text-neon2 border-neon2/40'
                          : 'bg-surface text-muted border-border hover:border-neon2/20'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {mode === 'RAPIDO' && (
                  <div className="space-y-3">
                    <p className="text-xs text-muted font-body">Informe o placar final da partida.</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <label className="block text-xs text-muted font-body mb-1">{getPlayerName(player1Id) || 'Jogador 1'}</label>
                        <input
                          type="number"
                          min="0"
                          max="99"
                          value={player1Score}
                          onChange={(e) => setPlayer1Score(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full bg-surface border border-neon/30 rounded-lg text-text font-mono text-center text-2xl px-4 py-3 focus:border-neon focus:shadow-[0_0_8px_rgba(0,255,149,0.2)]"
                        />
                      </div>
                      <span className="font-title text-xl text-muted mt-6">x</span>
                      <div className="flex-1">
                        <label className="block text-xs text-muted font-body mb-1">{getPlayerName(player2Id) || 'Jogador 2'}</label>
                        <input
                          type="number"
                          min="0"
                          max="99"
                          value={player2Score}
                          onChange={(e) => setPlayer2Score(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full bg-surface border border-neon2/30 rounded-lg text-text font-mono text-center text-2xl px-4 py-3 focus:border-neon2 focus:shadow-[0_0_8px_rgba(0,212,255,0.2)]"
                        />
                      </div>
                    </div>
                  </div>
                )}
                {mode === 'COMPLETO' && (
                  <p className="text-xs text-muted font-body">Registra bolas, faltas, pregos e tempo.</p>
                )}
              </div>

              {/* Ruleset */}
              <div className="space-y-3">
                <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
                  Regras (opcional)
                </label>
                <div className="relative">
                  <select
                    value={rulesetId}
                    onChange={(e) => setRulesetId(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg text-text font-body px-4 py-3 appearance-none cursor-pointer focus:border-neon3 focus:shadow-[0_0_8px_rgba(191,0,255,0.2)]"
                  >
                    <option value="">Padrão</option>
                    {rulesets.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* VS Display */}
              <div className="flex items-center justify-center md:col-span-2">
                {player1Id && player2Id ? (
                  <div className="text-center">
                    <p className="font-title text-2xl text-neon tracking-wider">VS</p>
                    <p className="text-xs text-muted mt-1">{getPlayerName(player1Id)} vs {getPlayerName(player2Id)}</p>
                  </div>
                ) : (
                  <p className="text-muted/50 text-sm italic font-body">Selecione os dois jogadores</p>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Error */}
          {error && (
            <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">
              {error}
            </div>
          )}

          {/* Submit */}
          <GlassCard className="flex items-center justify-between">
            <p className="text-sm text-muted font-body">
              {player1Id && player2Id
                ? `Pronto para iniciar: ${getPlayerName(player1Id)} vs ${getPlayerName(player2Id)}`
                : 'Selecione os jogadores para começar'}
            </p>
            <NeonButton
              type="submit"
              variant="neon"
              size="lg"
              loading={submitting}
              disabled={!player1Id || !player2Id}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Iniciar Partida
            </NeonButton>
          </GlassCard>
        </form>
      )}
    </div>
  )
}
