import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonInput from '../components/NeonInput'
import NeonButton from '../components/NeonButton'
import EditPlayerModal from '../components/EditPlayerModal'
import ConfirmModal from '../components/ConfirmModal'
import { playersAPI } from '../services/api'

interface Player {
  id: string
  nickname: string
  name?: string
  email?: string
  city?: string
}

export default function Players() {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [newNickname, setNewNickname] = useState('')
  const [newCity, setNewCity] = useState('')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState('')
  const [addSuccess, setAddSuccess] = useState('')
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; nickname: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchPlayers = async () => {
    try {
      const res = await playersAPI.list()
      setPlayers(Array.isArray(res.data) ? res.data : [])
    } catch {
      setPlayers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPlayers() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddError('')
    setAddSuccess('')
    if (!newNickname.trim()) return
    setAdding(true)
    try {
      await playersAPI.quickAdd({ nickname: newNickname.trim(), city: newCity.trim() })
      setAddSuccess(`Jogador "${newNickname.trim()}" adicionado!`)
      setNewNickname('')
      setNewCity('')
      fetchPlayers()
    } catch (err: any) {
      console.error(err)
      setAddError(err.response?.data?.error || 'Erro ao adicionar jogador')
    } finally {
      setAdding(false)
    }
  }

  const handleDeleteClick = (id: string, nickname: string) => {
    setDeleteTarget({ id, nickname })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await playersAPI.delete(deleteTarget.id)
      setDeleteTarget(null)
      fetchPlayers()
    } catch {
      setAddError('Erro ao excluir jogador')
    } finally {
      setDeleting(false)
    }
  }

  const filtered = players.filter((p) =>
    (p.nickname || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.city || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-title text-2xl text-neon2 tracking-wider">
            <span className="text-muted">// </span>JOGADORES
          </h1>
          <p className="text-muted font-body mt-1">
            {loading ? 'Carregando...' : `${players.length} jogador(es) cadastrado(s)`}
          </p>
        </div>
        <div className="w-full sm:w-72">
          <NeonInput
            placeholder="Buscar jogador..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
        </div>
      </div>

      {/* Formulário para adicionar jogador */}
      <GlassCard>
        <form onSubmit={handleAdd} className="space-y-4">
          <h3 className="font-title text-lg text-neon tracking-wider">
            + ADICIONAR JOGADOR
          </h3>
          <p className="text-sm text-muted font-body -mt-2">
            Cadastre rapidamente um jogador para a partida. Apenas o nome/apelido é obrigatório.
          </p>

          {addError && (
            <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">
              {addError}
            </div>
          )}
          {addSuccess && (
            <div className="p-3 rounded-lg bg-neon/10 border border-neon/30 text-neon text-sm font-body">
              {addSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <NeonInput
              label="Nome/Apelido *"
              name="nickname"
              placeholder="Como é conhecido"
              value={newNickname}
              onChange={(e) => setNewNickname(e.target.value)}
              required
            />
            <NeonInput
              label="Cidade"
              name="city"
              placeholder="Opcional"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
            />
            <div className="flex items-end">
              <NeonButton
                type="submit"
                variant="neon2"
                block
                loading={adding}
                disabled={!newNickname.trim()}
              >
                Adicionar
              </NeonButton>
            </div>
          </div>
        </form>
      </GlassCard>

      {/* Grid de jogadores */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="glass rounded-xl p-6 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-border" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-border rounded w-3/4" />
                  <div className="h-3 bg-border rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard className="text-center py-16">
          <div className="text-5xl mb-4 text-muted font-title">?</div>
          <h3 className="font-title text-lg text-text mb-2">Nenhum jogador encontrado</h3>
          <p className="text-muted font-body">
            {search ? 'Tente outro termo de busca.' : 'Adicione um jogador usando o formulário acima.'}
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((player) => (
            <div key={player.id} className="relative group">
              <Link to={`/players/${player.id}`}>
                <GlassCard hover glow="neon2" className="h-full">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-neon2 to-neon3 flex items-center justify-center font-title font-bold text-lg text-bg flex-shrink-0">
                      {(player.nickname || '?')[0].toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-body font-semibold text-text truncate">
                        {player.nickname}
                      </p>
                      {player.name && (
                        <p className="text-xs text-muted truncate">{player.name}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted font-mono">
                        {player.city && <span>{player.city}</span>}
                        {player.email && <span className="text-neon3">{player.email}</span>}
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </GlassCard>
              </Link>
              <button
                onClick={(e) => { e.preventDefault(); handleDeleteClick(player.id, player.nickname || ''); }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-danger/20 border border-danger/30 text-danger text-xs opacity-0 group-hover:opacity-100 hover:bg-danger/30 transition-opacity flex items-center justify-center"
                title="Excluir jogador"
              >
                ✕
              </button>
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setEditingPlayer(player); }}
                className="absolute top-2 right-9 w-6 h-6 rounded-full bg-neon2/20 border border-neon2/30 text-neon2 text-xs opacity-0 group-hover:opacity-100 hover:bg-neon2/30 transition-opacity flex items-center justify-center"
                title="Editar jogador"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Edit Player Modal */}
      {editingPlayer && (
        <EditPlayerModal
          player={editingPlayer}
          onClose={() => setEditingPlayer(null)}
          onSave={() => {
            setEditingPlayer(null)
            fetchPlayers()
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteTarget !== null}
        title="Excluir Jogador"
        message={`Tem certeza que deseja excluir "${deleteTarget?.nickname}"? Esta ação não pode ser desfeita.`}
        variant="danger"
        confirmLabel="Excluir"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
