import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import NeonInput from '../components/NeonInput'
import EditTournamentModal from '../components/EditTournamentModal'
import ConfirmModal from '../components/ConfirmModal'
import { tournamentsAPI } from '../services/api'

interface Tournament {
  id: string
  name: string
  description?: string
  status: string
  type?: string
  maxPlayers?: number
  currentPlayers?: number
  createdAt: string
  startDate?: string
}

export default function Tournaments() {
  const navigate = useNavigate()
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', type: 'ELIMINATORIA', maxPlayers: 8, mode: 'COMPLETO' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const user = localStorage.getItem('user')

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await tournamentsAPI.list()
        setTournaments(Array.isArray(res.data) ? res.data : [])
      } catch {
        setTournaments([])
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await tournamentsAPI.create(form)
      setTournaments((prev) => [...prev, res.data])
      setShowForm(false)
      setForm({ name: '', description: '', type: 'ELIMINATORIA', maxPlayers: 8, mode: 'COMPLETO' })
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao criar torneio.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteClick = (id: string, name: string) => {
    setDeleteTarget({ id, name })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await tournamentsAPI.delete(deleteTarget.id)
      setTournaments((prev) => prev.filter((t) => t.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch {
      setError('Erro ao excluir torneio')
    } finally {
      setDeleting(false)
    }
  }

  const statusColors: Record<string, string> = {
    IN_PROGRESS: 'border-l-neon',
    FINISHED: 'border-l-muted',
    DRAFT: 'border-l-neon2',
    CANCELLED: 'border-l-danger',
    OPEN: 'border-l-neon3',
  }

  const statusLabels: Record<string, string> = {
    IN_PROGRESS: 'Em Andamento',
    FINISHED: 'Finalizado',
    DRAFT: 'Rascunho',
    CANCELLED: 'Cancelado',
    OPEN: 'Inscrições Abertas',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-neon3 tracking-wider">
            <span className="text-muted">// </span>TORNEIOS
          </h1>
          <p className="text-muted font-body mt-1">Competições organizadas de sinuca</p>
        </div>
        {user && (
          <NeonButton variant="neon3" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancelar' : 'Novo Torneio'}
          </NeonButton>
        )}
      </div>

      {/* Create Form */}
      {showForm && (
        <GlassCard glow="neon3">
          <h3 className="font-title text-sm text-neon3 tracking-wider uppercase mb-4">Criar Torneio</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">{error}</div>
            )}
            <NeonInput
              label="Nome do Torneio"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Ex: Copa Bilhar Arena"
              required
            />
            <NeonInput
              label="Descrição"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Descrição do torneio..."
            />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">Tipo</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                  className="w-full bg-surface border border-border rounded-lg text-text font-body px-4 py-2.5"
                >
                  <option value="ELIMINATORIA">Eliminatória</option>
                  <option value="PONTOS">Pontos Corridos</option>
                  <option value="MISTO">Misto</option>
                </select>
              </div>
              <NeonInput
                label="Máx. Jogadores"
                type="number"
                min={2}
                max={64}
                value={form.maxPlayers}
                onChange={(e) => setForm((p) => ({ ...p, maxPlayers: Number(e.target.value) }))}
              />
            </div>
            <NeonButton type="submit" variant="neon3" loading={submitting}>Criar Torneio</NeonButton>
          </form>
        </GlassCard>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-xl p-6 animate-pulse"><div className="h-5 bg-border rounded w-1/3" /></div>
          ))}
        </div>
      ) : tournaments.length === 0 ? (
        <GlassCard className="text-center py-16">
          <div className="text-5xl mb-4">🏆</div>
          <h3 className="font-title text-lg text-text mb-2">Nenhum torneio ativo</h3>
          <p className="text-muted font-body">Crie o primeiro torneio ou aguarde novos eventos.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tournaments.map((t) => (
            <div key={t.id} className="relative group">
              <Link to={`/tournaments/${t.id}`}>
                <GlassCard hover className={`border-l-4 ${statusColors[t.status] || 'border-l-border'}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                          t.status === 'IN_PROGRESS' ? 'text-bg bg-neon animate-pulse-neon' :
                          t.status === 'OPEN' ? 'text-bg bg-neon3' :
                          'text-muted bg-white/10'
                        }`}>
                          {statusLabels[t.status] || t.status}
                        </span>
                      </div>
                      <h3 className="font-body font-bold text-text text-lg truncate">{t.name}</h3>
                      {t.description && <p className="text-sm text-muted mt-1 truncate">{t.description}</p>}
                      <div className="flex items-center gap-4 mt-2 text-xs font-mono text-muted">
                        <span>{t.currentPlayers || 0}/{t.maxPlayers || '-'} jogadores</span>
                        <span>{t.type || 'Eliminatória'}</span>
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </GlassCard>
              </Link>
              <button
                onClick={(e) => { e.preventDefault(); handleDeleteClick(t.id, t.name); }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-danger/20 border border-danger/30 text-danger text-xs opacity-0 group-hover:opacity-100 hover:bg-danger/30 transition-opacity flex items-center justify-center"
                title="Excluir torneio"
              >
                ✕
              </button>
              {(t.status === 'DRAFT' || t.status === 'OPEN') && (
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setEditingTournament(t); }}
                  className="absolute top-2 right-9 w-6 h-6 rounded-full bg-neon3/20 border border-neon3/30 text-neon3 text-xs opacity-0 group-hover:opacity-100 hover:bg-neon3/30 transition-opacity flex items-center justify-center"
                  title="Editar torneio"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Edit Tournament Modal */}
      {editingTournament && (
        <EditTournamentModal
          tournament={editingTournament}
          onClose={() => setEditingTournament(null)}
          onSave={() => {
            setEditingTournament(null)
            // Refresh the list
            tournamentsAPI.list().then((res) => {
              setTournaments(Array.isArray(res.data) ? res.data : [])
            }).catch(() => {})
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteTarget !== null}
        title="Excluir Torneio"
        message={`Tem certeza que deseja excluir "${deleteTarget?.name}"? Esta ação não pode ser desfeita.`}
        variant="danger"
        confirmLabel="Excluir"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
