import { useState, useEffect, useCallback } from 'react'
import type { FormEvent } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import EditTournamentModal from '../components/EditTournamentModal'
import ConfirmModal from '../components/ConfirmModal'
import TournamentBracket from '../components/TournamentBracket'
import DrawAnimation from '../components/DrawAnimation'
import AresNarration from '../components/AresNarration'
import { tournamentsAPI, playersAPI, aresAPI } from '../services/api'

interface PlayerDTO {
  id: string
  nickname: string
  city?: string
  tempOnly?: boolean
}

interface RegisteredPlayer {
  id: string
  player: PlayerDTO
  seed: number
  eliminated: boolean
}

interface TournamentData {
  id: string
  name: string
  description?: string
  status: string
  maxPlayers?: number
  minPlayers?: number
  startDate?: string
  endDate?: string
  createdAt: string
}

function BracketService_nextPowerOf2(n: number): number {
  if (n <= 1) return 2
  let p = 1
  while (p < n) p <<= 1
  return p
}

export default function TournamentDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [tournament, setTournament] = useState<TournamentData | null>(null)
  const [registeredPlayers, setRegisteredPlayers] = useState<RegisteredPlayer[]>([])
  const [allPlayers, setAllPlayers] = useState<PlayerDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [registering, setRegistering] = useState(false)

  // Quick-add form
  const [newNickname, setNewNickname] = useState('')
  const [newCity, setNewCity] = useState('')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState('')

  // Direct registration (temp player)
  const [tempNickname, setTempNickname] = useState('')
  const [tempCity, setTempCity] = useState('')

  // Bracket state
  const [bracketData, setBracketData] = useState<any>(null)
  const [bracketLoading, setBracketLoading] = useState(false)
  const [bracketError, setBracketError] = useState('')
  const [showDraw, setShowDraw] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [tournamentNarrationKey, setTournamentNarrationKey] = useState(0)
  const [aresCustomText, setAresCustomText] = useState('')
  const [aresEventKey, setAresEventKey] = useState(0)
  const [finishing, setFinishing] = useState(false)

  // ── Edit modal state ──
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showFinishConfirm, setShowFinishConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const tRes = await tournamentsAPI.getById(id!)
      setTournament(tRes.data)
      const regRes = await tournamentsAPI.getPlayers(id!)
      setRegisteredPlayers(Array.isArray(regRes.data) ? regRes.data : [])
      const allPRes = await playersAPI.list()
      setAllPlayers(Array.isArray(allPRes.data) ? allPRes.data : [])
    } catch {
      setError('Torneio não encontrado.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  const isDraft = tournament?.status === 'DRAFT' || tournament?.status === 'OPEN'

  const handleRegister = async (playerId: string) => {
    if (!id) return
    setRegistering(true)
    try {
      await tournamentsAPI.registerPlayer(id, playerId)
      await loadData()
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Erro ao inscrever jogador.'
      setError(msg)
    } finally {
      setRegistering(false)
    }
  }

  const handleQuickAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!newNickname.trim() || !id) return
    setAddError('')
    setAdding(true)
    try {
      const res = await playersAPI.quickAdd({ nickname: newNickname.trim(), city: newCity.trim() })
      const newPlayer = res.data
      await tournamentsAPI.registerPlayer(id, newPlayer.id)
      setNewNickname('')
      setNewCity('')
      await loadData()
    } catch (err: any) {
      setAddError(err.response?.data?.error || 'Erro ao adicionar jogador')
    } finally {
      setAdding(false)
    }
  }

  const handleRegisterDirect = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tempNickname.trim() || !id) return
    setAdding(true)
    try {
      await tournamentsAPI.registerDirect(id, { nickname: tempNickname.trim(), city: tempCity.trim() })
      setTempNickname('')
      setTempCity('')
      await loadData()
    } catch (err: any) {
      setAddError(err.response?.data?.error || 'Erro ao inscrever jogador')
    } finally {
      setAdding(false)
    }
  }

  const getUnregisteredPlayers = () => {
    const registeredIds = new Set(registeredPlayers.map(rp => rp.player.id))
    return allPlayers.filter(p => !registeredIds.has(p.id))
  }

  const handleGenerateBracket = async (drawMode?: string) => {
    if (!id) return
    setGenerating(true)
    setBracketError('')
    try {
      const res = await tournamentsAPI.generateBracket(id, drawMode || 'random')
      setBracketData(res.data)
      setShowDraw(false)
      await loadData()
    } catch (err: any) {
      setBracketError(err.response?.data?.error || 'Erro ao gerar chave')
    } finally {
      setGenerating(false)
    }
  }

  const loadBracket = async () => {
    if (!id) return
    setBracketLoading(true)
    try {
      const res = await tournamentsAPI.getBracket(id)
      setBracketData(res.data)
      setTournamentNarrationKey((k) => k + 1)
    } catch {
      // No bracket yet
    } finally {
      setBracketLoading(false)
    }
  }

  useEffect(() => {
    if (id) loadBracket()
  }, [id])

  const handleDeleteTournament = async () => {
    if (!id) return
    setDeleting(true)
    try {
      await tournamentsAPI.delete(id)
      navigate('/tournaments')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao excluir torneio')
      setShowDeleteConfirm(false)
    } finally {
      setDeleting(false)
    }
  }

  const confirmFinishTournament = async () => {
    if (!id) return
    setFinishing(true)
    try {
      await tournamentsAPI.changeStatus(id, 'FINISHED')
      setShowFinishConfirm(false)
      await loadData()
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erro ao finalizar torneio')
    } finally {
      setFinishing(false)
    }
  }

  const handleStartTournamentMatch = async (match: any) => {
    try {
      const res = await aresAPI.narrateTournamentMatch(id!, match.id, 'START')
      setAresCustomText(res.data.narration || '')
    } catch { /* silent */ }
  }

  const handleFinishTournamentMatch = async (match: any) => {
    try {
      const res = await aresAPI.narrateTournamentMatch(id!, match.id, 'FINISH')
      setAresCustomText(res.data.narration || '')
    } catch { /* silent */ }
  }

  const handleFinishTournament = async () => {
    if (!id || !tournament) return
    setShowFinishConfirm(true)
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-8 bg-border rounded w-48" />
        <div className="h-64 bg-card rounded-xl" />
      </div>
    )
  }

  if (error || !tournament) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4 text-muted font-title">?</div>
        <h2 className="font-title text-2xl text-text mb-2">Torneio não encontrado</h2>
        <p className="text-muted font-body mb-6">{error}</p>
        <NeonButton variant="neon" onClick={() => navigate('/tournaments')}>Ver torneios</NeonButton>
      </div>
    )
  }

  const statusLabels: Record<string, string> = {
    DRAFT: 'Rascunho',
    OPEN: 'Inscrições Abertas',
    IN_PROGRESS: 'Em Andamento',
    FINISHED: 'Finalizado',
    CANCELLED: 'Cancelado',
  }

  const statusColor = tournament.status === 'IN_PROGRESS' ? 'text-neon' :
    tournament.status === 'OPEN' ? 'text-neon3' : 'text-muted'

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link to="/tournaments" className="text-sm text-muted hover:text-neon2 transition-colors font-body">
            &larr; Voltar para Torneios
          </Link>
          <h1 className="font-title text-2xl text-neon3 tracking-wider mt-2">
            <span className="text-muted">// </span>{tournament.name}
          </h1>
          {tournament.description && (
            <p className="text-muted font-body mt-1">{tournament.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-lg text-xs font-mono font-bold ${statusColor} bg-white/10`}>
            {statusLabels[tournament.status] || tournament.status}
          </span>
          {tournament.status === 'IN_PROGRESS' && (
            <NeonButton variant="neon" size="sm" onClick={handleFinishTournament}>
              Finalizar Torneio
            </NeonButton>
          )}
          {isDraft && (
            <NeonButton variant="neon2" size="sm" onClick={() => setShowEditModal(true)}>
              Editar
            </NeonButton>
          )}
          {isDraft && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3 py-1 rounded-lg text-xs font-mono text-danger border border-danger/30 hover:bg-danger/10 transition-colors"
              title="Excluir torneio"
            >
              Excluir
            </button>
          )}
        </div>
      </div>

      {/* Edit Tournament Modal */}
      {showEditModal && tournament && (
        <EditTournamentModal
          tournament={tournament}
          onClose={() => setShowEditModal(false)}
          onSave={() => { setShowEditModal(false); loadData(); }}
        />
      )}

      {/* Info Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-neon3">{registeredPlayers.length}</p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Inscritos</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-neon2">{tournament.maxPlayers || 'Ilimitado'}</p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Máximo</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-neon">{tournament.minPlayers || 2}</p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Mínimo</p>
        </GlassCard>
        <GlassCard className="text-center p-4">
          <p className="text-2xl font-mono font-bold text-gold">
            {tournament.startDate
              ? new Date(tournament.startDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
              : '-'}
          </p>
          <p className="text-xs text-muted font-title tracking-wider mt-1">Início</p>
        </GlassCard>
      </div>

      {/* Add Player Section (only in DRAFT/OPEN) */}
      {isDraft && (
        <div className="space-y-4">
          {/* EXISTING PLAYERS */}
          <GlassCard glow="neon3">
            <h3 className="font-title text-sm text-neon3 tracking-wider uppercase mb-4">
              JOGADORES CADASTRADOS
            </h3>
            {allPlayers.length === 0 ? (
              <p className="text-muted/50 text-sm italic">Nenhum jogador cadastrado no sistema.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {getUnregisteredPlayers().length === 0 ? (
                  <p className="text-muted/50 text-sm italic">Todos os jogadores já estão inscritos.</p>
                ) : (
                  getUnregisteredPlayers().map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleRegister(p.id)}
                      disabled={registering}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border text-sm font-body text-text hover:border-neon3/50 hover:bg-neon3/5 transition-colors disabled:opacity-50"
                    >
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-neon3 to-neon2 flex items-center justify-center font-title text-[10px] text-bg flex-shrink-0">
                        {p.nickname[0]?.toUpperCase() || '?'}
                      </div>
                      <span className="truncate max-w-[120px]">{p.nickname}</span>
                      {p.city && <span className="text-[10px] text-muted hidden sm:inline">({p.city})</span>}
                      <span className="text-neon3 ml-1 font-bold">+</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </GlassCard>

          {/* NEW PLAYER (permanent) */}
          <GlassCard>
            <h3 className="font-title text-sm text-neon tracking-wider uppercase mb-2">
              + Cadastrar Novo Jogador (cliente fixo)
            </h3>
            <p className="text-xs text-muted font-body mb-3">
              Adiciona ao sistema E inscreve no torneio. Use para jogadores que frequentam o estabelecimento.
            </p>
            <form onSubmit={handleQuickAdd} className="flex gap-2">
              <input
                type="text"
                placeholder="Nome/Apelido *"
                value={newNickname}
                onChange={(e) => setNewNickname(e.target.value)}
                className="flex-1 bg-surface border border-border rounded-lg text-text font-body px-3 py-2 text-sm focus:border-neon"
                required
              />
              <input
                type="text"
                placeholder="Cidade"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="w-28 bg-surface border border-border rounded-lg text-text font-body px-3 py-2 text-sm focus:border-neon hidden sm:block"
              />
              <NeonButton type="submit" variant="neon" loading={adding} disabled={!newNickname.trim()} size="sm">
                + Cadastrar
              </NeonButton>
            </form>
            {addError && <p className="text-danger text-xs mt-2">{addError}</p>}
          </GlassCard>

          {/* TOURNAMENT-ONLY PLAYER */}
          <GlassCard glow="neon">
            <h3 className="font-title text-sm text-neon tracking-wider uppercase mb-2">
              🎱 Inscrever Jogador (só para o torneio)
            </h3>
            <p className="text-xs text-muted font-body mb-3">
              Apenas para este torneio. O jogador NÃO será cadastrado no sistema permanentemente.
            </p>
            <form onSubmit={handleRegisterDirect} className="flex gap-2">
              <input
                type="text"
                placeholder="Nome/Apelido *"
                value={tempNickname}
                onChange={(e) => setTempNickname(e.target.value)}
                className="flex-1 bg-surface border border-neon/30 rounded-lg text-text font-body px-3 py-2 text-sm focus:border-neon"
                required
              />
              <input
                type="text"
                placeholder="Cidade"
                value={tempCity}
                onChange={(e) => setTempCity(e.target.value)}
                className="w-28 bg-surface border border-neon/30 rounded-lg text-text font-body px-3 py-2 text-sm focus:border-neon hidden sm:block"
              />
              <NeonButton type="submit" variant="neon2" loading={adding} disabled={!tempNickname.trim()} size="sm">
                Inscrever
              </NeonButton>
            </form>
          </GlassCard>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">{error}</div>
      )}

      {/* Registered Players */}
      <GlassCard glow="neon3">
        <h3 className="font-title text-sm text-neon3 tracking-wider uppercase mb-4">
          Jogadores Inscritos ({registeredPlayers.length})
        </h3>
        {registeredPlayers.length === 0 ? (
          <p className="text-muted/50 text-sm italic font-body text-center py-8">
            Nenhum jogador inscrito ainda.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {registeredPlayers
              .sort((a, b) => (a.seed || 999) - (b.seed || 999))
              .map((rp) => {
                const isTemp = rp.player?.tempOnly
                const playerId = rp.player?.id
                const nickname = rp.player?.nickname || '?'

                const card = (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-surface border border-border hover:border-neon3/30 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon3 to-neon2 flex items-center justify-center font-title text-xs text-bg flex-shrink-0">
                      {nickname[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-body font-semibold text-text truncate">{nickname}</p>
                      {rp.player?.city && (
                        <p className="text-[10px] text-muted truncate">{rp.player.city}</p>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-muted bg-white/5 px-2 py-0.5 rounded">
                      #{rp.seed || '-'}
                    </span>
                  </div>
                )

                return isTemp || !playerId
                  ? <div key={rp.id} className="cursor-default opacity-80">{card}</div>
                  : <Link key={rp.id} to={`/players/${playerId}`}>{card}</Link>
              })}
          </div>
        )}
      </GlassCard>

      {/* Draw & Bracket Actions */}
      {isDraft && registeredPlayers.length >= 2 && (
        <GlassCard glow="neon" className="text-center">
          <h3 className="font-title text-sm text-neon tracking-wider uppercase mb-2">Sorteio & Chaveamento</h3>
          <p className="text-xs text-muted font-body mb-4">
            {registeredPlayers.length} jogador(es) inscrito(s) — {BracketService_nextPowerOf2(registeredPlayers.length)} vagas no chaveamento
          </p>
          <NeonButton
            variant="neon"
            onClick={() => handleGenerateBracket('random')}
            loading={generating}
            size="lg"
          >
            🎲 Sorteio Rápido
          </NeonButton>
          {bracketError && (
            <p className="text-danger text-sm mt-3">{bracketError}</p>
          )}
        </GlassCard>
      )}

      {/* Regenerate bracket for IN_PROGRESS tournaments */}
      {!isDraft && tournament?.status === 'IN_PROGRESS' && registeredPlayers.length >= 2 && (
        <GlassCard glow="neon2" className="text-center">
          <h3 className="font-title text-sm text-neon2 tracking-wider uppercase mb-2">Regenerar Chaveamento</h3>
          <p className="text-xs text-muted font-body mb-4">
            Útil para corrigir chaveamentos criados antes das correções. Todos os resultados atuais serão perdidos.
          </p>
          <NeonButton
            variant="neon2"
            onClick={() => handleGenerateBracket('random')}
            loading={generating}
            size="lg"
          >
            🔄 Regenerar Chave
          </NeonButton>
          {bracketError && (
            <p className="text-danger text-sm mt-3">{bracketError}</p>
          )}
        </GlassCard>
      )}

      {/* Draw Animation Modal */}
      {showDraw && (
        <DrawAnimation
          players={registeredPlayers.map(rp => rp.player)}
          onComplete={() => {
            handleGenerateBracket('numbered')
          }}
          onClose={() => setShowDraw(false)}
        />
      )}

      {/* Bracket Visualization */}
      {bracketData && bracketData.rounds && (
        <>
          <AresNarration
            matchId={`tournament-${id}`}
            personality="entusiasta"
            forceRefresh={tournamentNarrationKey}
            customText={aresCustomText}
            eventKey={aresEventKey}
          />
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-title text-sm text-neon tracking-wider uppercase">
                CHAVEAMENTO
              </h3>
              <span className="text-[10px] font-mono text-muted bg-white/5 px-2 py-0.5 rounded">
                {bracketData.totalRounds} rodada(s) · {bracketData.playerCount} jogador(es)
              </span>
            </div>
            <TournamentBracket
              tournamentId={id!}
              tournamentName={tournament.name}
              rounds={bracketData.rounds}
              totalRounds={bracketData.totalRounds}
              onBracketRefresh={loadBracket}
              onMatchStart={handleStartTournamentMatch}
              onMatchFinish={handleFinishTournamentMatch}
            />
          </GlassCard>
        </>
      )}

      {/* Bracket placeholder */}
      {!bracketData && !bracketLoading && !isDraft && (
        <GlassCard>
          <h3 className="font-title text-sm text-neon3 tracking-wider uppercase mb-4">Chaveamento</h3>
          <div className="text-center py-12">
            <div className="text-5xl mb-4 text-muted font-title">?</div>
            <p className="text-muted font-body">O chaveamento será exibido aqui quando o torneio iniciar.</p>
          </div>
        </GlassCard>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={showDeleteConfirm}
        title="Excluir Torneio"
        message="Tem certeza que deseja excluir este torneio? Esta ação não pode ser desfeita."
        variant="danger"
        confirmLabel="Excluir"
        loading={deleting}
        onConfirm={handleDeleteTournament}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      {/* Finish Confirmation Modal */}
      <ConfirmModal
        open={showFinishConfirm}
        title="Finalizar Torneio"
        message={`Finalizar o torneio "${tournament?.name}"? Os resultados atuais serão mantidos.`}
        variant="neon"
        confirmLabel="Finalizar"
        loading={finishing}
        onConfirm={confirmFinishTournament}
        onCancel={() => setShowFinishConfirm(false)}
      />
    </div>
  )
}
