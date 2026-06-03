import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonInput from '../components/NeonInput'
import NeonButton from '../components/NeonButton'
import NeonSelect from '../components/NeonSelect'
import NeonTextarea from '../components/NeonTextarea'
import StatusBadge from '../components/StatusBadge'
import ConfirmModal from '../components/ConfirmModal'
import { tournamentsAPI } from '../services/api'
import { useToast } from '../components/ErrorToast'

interface TournamentData {
  id: string
  name: string
  description?: string
  status: string
  maxPlayers?: number
  minPlayers?: number
  startDate?: string
  endDate?: string
  createdAt?: string
}

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Rascunho' },
  { value: 'OPEN', label: 'Inscrições Abertas' },
  { value: 'IN_PROGRESS', label: 'Em Andamento' },
  { value: 'FINISHED', label: 'Finalizado' },
  { value: 'CANCELLED', label: 'Cancelado' },
]

const STATUS_VARIANT: Record<string, 'muted' | 'neon3' | 'neon' | 'muted' | 'danger'> = {
  DRAFT: 'muted',
  OPEN: 'neon3',
  IN_PROGRESS: 'neon',
  FINISHED: 'muted',
  CANCELLED: 'danger',
}

/** Converte ISO date para valor de datetime-local (YYYY-MM-DDTHH:MM) */
function toDatetimeLocal(iso?: string): string {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return ''
    // Formato local: YYYY-MM-DDTHH:MM
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  } catch {
    return ''
  }
}

export default function TournamentEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showError } = useToast()

  const [tournament, setTournament] = useState<TournamentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [fetchError, setFetchError] = useState('')

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('DRAFT')
  const [maxPlayers, setMaxPlayers] = useState('')
  const [minPlayers, setMinPlayers] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Delete confirmation
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!id) return
    ;(async () => {
      try {
        const res = await tournamentsAPI.getById(id)
        const t = res.data as TournamentData
        setTournament(t)
        setName(t.name || '')
        setDescription(t.description || '')
        setStatus(t.status || 'DRAFT')
        setMaxPlayers(t.maxPlayers != null ? String(t.maxPlayers) : '')
        setMinPlayers(t.minPlayers != null ? String(t.minPlayers) : '')
        setStartDate(toDatetimeLocal(t.startDate))
        setEndDate(toDatetimeLocal(t.endDate))
      } catch (err) {
        setFetchError('Torneio não encontrado.')
        showError(err)
      } finally {
        setLoading(false)
      }
    })()
  }, [id])

  const validate = (): boolean => {
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = 'Nome do torneio é obrigatório'
    if (maxPlayers && (isNaN(Number(maxPlayers)) || Number(maxPlayers) < 2)) {
      errors.maxPlayers = 'Mínimo 2 jogadores'
    }
    if (minPlayers && (isNaN(Number(minPlayers)) || Number(minPlayers) < 2)) {
      errors.minPlayers = 'Mínimo 2 jogadores'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate() || !id) return

    setSaving(true)
    try {
      await tournamentsAPI.update(id, {
        name: name.trim(),
        description: description.trim() || null,
        maxPlayers: maxPlayers ? Number(maxPlayers) : null,
        minPlayers: minPlayers ? Number(minPlayers) : null,
        startDate: startDate ? new Date(startDate).toISOString() : null,
        endDate: endDate ? new Date(endDate).toISOString() : null,
        status,
      })
      navigate(`/tournaments/${id}`)
    } catch (err) {
      showError(err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!id) return
    setDeleting(true)
    try {
      await tournamentsAPI.delete(id)
      navigate('/tournaments')
    } catch (err) {
      showError(err)
    } finally {
      setDeleting(false)
      setShowDelete(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-6 bg-border rounded w-48" />
        <div className="glass rounded-xl p-6 space-y-4">
          <div className="h-10 bg-border rounded-lg" />
          <div className="h-20 bg-border rounded-lg" />
          <div className="h-10 bg-border rounded-lg" />
        </div>
      </div>
    )
  }

  // Error / not found
  if (fetchError || !tournament) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4 text-muted font-title">?</div>
        <h2 className="font-title text-2xl text-text mb-2">Torneio não encontrado</h2>
        <p className="text-muted font-body mb-6">{fetchError}</p>
        <NeonButton variant="neon" onClick={() => navigate('/tournaments')}>
          Ver torneios
        </NeonButton>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm font-body text-muted">
        <Link to="/tournaments" className="hover:text-neon3 transition-colors">
          Torneios
        </Link>
        <span className="text-muted/40">/</span>
        <Link
          to={`/tournaments/${id}`}
          className="hover:text-neon3 transition-colors truncate max-w-[200px]"
        >
          {tournament.name}
        </Link>
        <span className="text-muted/40">/</span>
        <span className="text-neon3">Editar</span>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-neon3 tracking-wider">
            <span className="text-muted">// </span>EDITAR TORNEIO
          </h1>
          <p className="text-muted font-body mt-1">{tournament.name}</p>
        </div>
        <NeonButton
          variant="danger"
          size="sm"
          onClick={() => setShowDelete(true)}
        >
          Excluir
        </NeonButton>
      </div>

      {/* Edit Form */}
      <GlassCard glow="neon3">
        <form onSubmit={handleSave} className="space-y-5">
          {/* Status atual (read-only preview) */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-surface border border-border">
            <span className="text-xs text-muted font-body uppercase tracking-wider">
              Status atual:
            </span>
            <StatusBadge
              status={tournament.status}
              label={STATUS_OPTIONS.find((o) => o.value === tournament.status)?.label || tournament.status}
            />
          </div>

          <NeonInput
            label="Nome do Torneio"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Copa Bilhar Arena"
            error={formErrors.name}
            required
            autoFocus
          />

          <NeonTextarea
            label="Descrição"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição do torneio..."
          />

          <div className="grid grid-cols-2 gap-4">
            <NeonInput
              label="Máx. Jogadores"
              type="number"
              min={2}
              max={128}
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(e.target.value)}
              placeholder="Ex: 16"
              error={formErrors.maxPlayers}
            />
            <NeonInput
              label="Mín. Jogadores"
              type="number"
              min={2}
              max={128}
              value={minPlayers}
              onChange={(e) => setMinPlayers(e.target.value)}
              placeholder="Ex: 2"
              error={formErrors.minPlayers}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <NeonInput
              label="Data/Hora Início"
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <NeonInput
              label="Data/Hora Fim"
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <NeonSelect
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </NeonSelect>

          {/* Metadata (read-only) */}
          {tournament.createdAt && (
            <div className="p-3 rounded-lg bg-surface border border-border">
              <p className="text-xs text-muted font-body uppercase tracking-wider mb-1">
                Criado em
              </p>
              <p className="text-sm text-text font-mono">
                {new Date(tournament.createdAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <NeonButton
              type="submit"
              variant="neon3"
              loading={saving}
              size="lg"
            >
              Salvar Alterações
            </NeonButton>
            <NeonButton
              type="button"
              variant="neon"
              onClick={() => navigate(`/tournaments/${id}`)}
              disabled={saving}
            >
              Cancelar
            </NeonButton>
          </div>
        </form>
      </GlassCard>

      {/* Delete confirmation modal */}
      <ConfirmModal
        open={showDelete}
        title="Excluir Torneio"
        message={`Tem certeza que deseja excluir "${tournament.name}"? Esta ação não pode ser desfeita e todos os dados do torneio serão perdidos.`}
        variant="danger"
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  )
}
