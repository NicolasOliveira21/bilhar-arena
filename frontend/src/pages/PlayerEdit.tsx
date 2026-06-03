import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonInput from '../components/NeonInput'
import NeonButton from '../components/NeonButton'
import ConfirmModal from '../components/ConfirmModal'
import { playersAPI } from '../services/api'
import { useToast } from '../components/ErrorToast'
import type { ErrorCode } from '../types/api-error'

interface PlayerData {
  id: string
  nickname: string
  city?: string
  state?: string
  name?: string
}

export default function PlayerEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showError } = useToast()

  const [player, setPlayer] = useState<PlayerData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [fetchError, setFetchError] = useState('')

  // Form state
  const [nickname, setNickname] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Delete confirmation
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!id) return
    ;(async () => {
      try {
        const res = await playersAPI.getById(id)
        const p = res.data as PlayerData
        setPlayer(p)
        setNickname(p.nickname || '')
        setCity(p.city || '')
        setState(p.state || '')
      } catch (err) {
        setFetchError('Jogador não encontrado.')
        showError(err)
      } finally {
        setLoading(false)
      }
    })()
  }, [id])

  const validate = (): boolean => {
    const errors: Record<string, string> = {}
    if (!nickname.trim()) errors.nickname = 'Apelido é obrigatório'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate() || !id) return

    setSaving(true)
    try {
      await playersAPI.update(id, {
        nickname: nickname.trim(),
        city: city.trim() || undefined,
        state: state.trim() || undefined,
      })
      navigate(`/players/${id}`)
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
      await playersAPI.delete(id)
      navigate('/players')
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
          <div className="h-10 bg-border rounded-lg" />
          <div className="h-10 bg-border rounded-lg" />
        </div>
      </div>
    )
  }

  // Error / not found
  if (fetchError || !player) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4 text-muted font-title">?</div>
        <h2 className="font-title text-2xl text-text mb-2">Jogador não encontrado</h2>
        <p className="text-muted font-body mb-6">{fetchError}</p>
        <NeonButton variant="neon" onClick={() => navigate('/players')}>
          Ver jogadores
        </NeonButton>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm font-body text-muted">
        <Link to="/players" className="hover:text-neon2 transition-colors">
          Jogadores
        </Link>
        <span className="text-muted/40">/</span>
        <Link
          to={`/players/${id}`}
          className="hover:text-neon2 transition-colors truncate max-w-[200px]"
        >
          {player.nickname}
        </Link>
        <span className="text-muted/40">/</span>
        <span className="text-neon2">Editar</span>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-neon2 tracking-wider">
            <span className="text-muted">// </span>EDITAR JOGADOR
          </h1>
          <p className="text-muted font-body mt-1">{player.nickname}</p>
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
      <GlassCard glow="neon2">
        <form onSubmit={handleSave} className="space-y-5">
          <NeonInput
            label="Apelido"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Apelido do jogador"
            error={formErrors.nickname}
            required
            autoFocus
          />

          <NeonInput
            label="Cidade"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ex: São Paulo"
          />

          <NeonInput
            label="Estado"
            value={state}
            onChange={(e) => setState(e.target.value)}
            placeholder="Ex: SP"
          />

          {/* Player info (read-only) */}
          {player.name && (
            <div className="p-3 rounded-lg bg-surface border border-border">
              <p className="text-xs text-muted font-body uppercase tracking-wider mb-1">
                Nome completo
              </p>
              <p className="text-sm text-text font-body">{player.name}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <NeonButton
              type="submit"
              variant="neon2"
              loading={saving}
              size="lg"
            >
              Salvar Alterações
            </NeonButton>
            <NeonButton
              type="button"
              variant="neon"
              onClick={() => navigate(`/players/${id}`)}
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
        title="Excluir Jogador"
        message={`Tem certeza que deseja excluir "${player.nickname}"? Esta ação não pode ser desfeita.`}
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
