import { useState } from 'react'
import GlassCard from './GlassCard'
import NeonInput from './NeonInput'
import NeonButton from './NeonButton'
import { playersAPI } from '../services/api'

interface PlayerData {
  id: string
  nickname: string
  city?: string
}

interface EditPlayerModalProps {
  player: PlayerData
  onClose: () => void
  onSave: () => void
}

export default function EditPlayerModal({ player, onClose, onSave }: EditPlayerModalProps) {
  const [nickname, setNickname] = useState(player.nickname || '')
  const [city, setCity] = useState(player.city || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!nickname.trim()) return
    setSaving(true)
    try {
      await playersAPI.update(player.id, {
        nickname: nickname.trim(),
        city: city.trim() || undefined,
      })
      onSave()
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Erro ao atualizar jogador.'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  const initial = (nickname || '?')[0].toUpperCase()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-slide-up">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-bg/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <GlassCard className="relative z-10 w-full max-w-md" glow="neon2">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon2 to-neon3 flex items-center justify-center font-title font-bold text-bg flex-shrink-0">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-title text-lg text-neon2 tracking-wider">
              EDITAR JOGADOR
            </h2>
            <p className="text-xs text-muted font-mono truncate">ID: {player.id}</p>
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
            label="Nome / Apelido *"
            placeholder="Como é conhecido"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            required
          />

          <NeonInput
            label="Cidade"
            placeholder="Opcional"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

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
              variant="neon2"
              loading={saving}
              disabled={!nickname.trim()}
            >
              Salvar
            </NeonButton>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
