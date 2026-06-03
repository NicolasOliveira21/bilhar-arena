import { useState } from 'react'
import GlassCard from './GlassCard'
import NeonInput from './NeonInput'
import NeonButton from './NeonButton'
import { tournamentsAPI } from '../services/api'

interface TournamentData {
  id: string
  name: string
  description?: string
  status: string
  type?: string
  maxPlayers?: number
  minPlayers?: number
  startDate?: string
  endDate?: string
}

interface EditTournamentModalProps {
  tournament: TournamentData
  onClose: () => void
  onSave: () => void
}

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Rascunho' },
  { value: 'OPEN', label: 'Inscrições Abertas' },
  { value: 'IN_PROGRESS', label: 'Em Andamento' },
  { value: 'FINISHED', label: 'Finalizado' },
  { value: 'CANCELLED', label: 'Cancelado' },
]

function toDatetimeLocal(iso: string | undefined | null): string {
  if (!iso) return ''
  // ISO 8601 → datetime-local format (YYYY-MM-DDTHH:mm)
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return ''
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  } catch {
    return ''
  }
}

export default function EditTournamentModal({ tournament, onClose, onSave }: EditTournamentModalProps) {
  const [name, setName] = useState(tournament.name || '')
  const [description, setDescription] = useState(tournament.description || '')
  const [maxPlayers, setMaxPlayers] = useState(tournament.maxPlayers ?? 8)
  const [minPlayers, setMinPlayers] = useState(tournament.minPlayers ?? 2)
  const [startDate, setStartDate] = useState(toDatetimeLocal(tournament.startDate))
  const [endDate, setEndDate] = useState(toDatetimeLocal(tournament.endDate))
  const [status, setStatus] = useState(tournament.status || 'DRAFT')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) return
    setSaving(true)
    try {
      // Envia payload COMPLETO — todos os campos preenchidos
      // (backend faz null-check por campo em TournamentService.update:80-86)
      await tournamentsAPI.update(tournament.id, {
        name: name.trim(),
        description: description.trim() || null,
        maxPlayers,
        minPlayers,
        startDate: startDate ? new Date(startDate).toISOString() : null,
        endDate: endDate ? new Date(endDate).toISOString() : null,
        status,
      })
      onSave()
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Erro ao atualizar torneio.'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  const statusColors: Record<string, string> = {
    DRAFT: 'text-muted',
    OPEN: 'text-neon3',
    IN_PROGRESS: 'text-neon',
    FINISHED: 'text-muted',
    CANCELLED: 'text-danger',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-slide-up">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-bg/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <GlassCard className="relative z-10 w-full max-w-lg" glow="neon3">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-title text-lg text-neon3 tracking-wider">
              EDITAR TORNEIO
            </h2>
            <p className="text-xs text-muted font-mono mt-0.5">
              ID: {tournament.id} · Status atual:{' '}
              <span className={statusColors[tournament.status]}>
                {STATUS_OPTIONS.find((o) => o.value === tournament.status)?.label || tournament.status}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-border text-muted hover:text-text hover:border-text/30 transition-colors flex items-center justify-center flex-shrink-0"
            title="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">
              {error}
            </div>
          )}

          <NeonInput
            label="Nome do Torneio *"
            placeholder="Ex: Copa Bilhar Arena 2025"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <NeonInput
            label="Descrição"
            placeholder="Descrição do torneio..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <NeonInput
              label="Máx. Jogadores"
              type="number"
              min={2}
              max={64}
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(Math.max(2, parseInt(e.target.value) || 2))}
            />
            <NeonInput
              label="Mín. Jogadores"
              type="number"
              min={2}
              max={64}
              value={minPlayers}
              onChange={(e) => setMinPlayers(Math.max(2, parseInt(e.target.value) || 2))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NeonInput
              label="Data de Início"
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <NeonInput
              label="Data de Término"
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg text-text font-body px-4 py-2.5 appearance-none cursor-pointer focus:border-neon3 focus:shadow-[0_0_8px_rgba(191,0,255,0.2)]"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <NeonButton
              type="button"
              variant="neon"
              onClick={onClose}
              disabled={saving}
            >
              Cancelar
            </NeonButton>
            <NeonButton
              type="submit"
              variant="neon3"
              loading={saving}
              disabled={!name.trim()}
            >
              Salvar
            </NeonButton>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
