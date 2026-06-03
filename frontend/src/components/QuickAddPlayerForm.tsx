import { useState, type FormEvent } from 'react'
import NeonInput from './NeonInput'
import NeonButton from './NeonButton'

interface QuickAddPlayerFormProps {
  /** Called with nickname + city when form is submitted successfully */
  onAdd: (nickname: string, city: string) => Promise<void>
  /** Variant for the submit button */
  variant?: 'neon' | 'neon2' | 'neon3'
  /** Label for the submit button */
  submitLabel?: string
  /** Placeholder text for the nickname field */
  placeholder?: string
}

/**
 * Formulário reutilizável de quick-add de jogador.
 *
 * Usado em Players.tsx (cadastro rápido) e TournamentDetail.tsx
 * (cadastrar novo jogador + inscrever no torneio).
 *
 * Estado interno: nickname, city, loading, error.
 * Apenas o callback onAdd é exposto — o componente é autossuficiente.
 */
export default function QuickAddPlayerForm({
  onAdd,
  variant = 'neon',
  submitLabel = 'Adicionar',
  placeholder = 'Nome/Apelido *',
}: QuickAddPlayerFormProps) {
  const [nickname, setNickname] = useState('')
  const [city, setCity] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!nickname.trim()) return
    setError('')
    setAdding(true)
    try {
      await onAdd(nickname.trim(), city.trim())
      setNickname('')
      setCity('')
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Erro ao adicionar jogador')
    } finally {
      setAdding(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        placeholder={placeholder}
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        className="flex-1 bg-surface border border-border rounded-lg text-text font-body px-3 py-2 text-sm focus:border-neon"
        required
      />
      <input
        type="text"
        placeholder="Cidade"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        className="w-28 bg-surface border border-border rounded-lg text-text font-body px-3 py-2 text-sm focus:border-neon hidden sm:block"
      />
      <NeonButton
        type="submit"
        variant={variant}
        loading={adding}
        disabled={!nickname.trim()}
        size="sm"
      >
        {submitLabel}
      </NeonButton>
      {error && <p className="text-danger text-xs mt-2">{error}</p>}
    </form>
  )
}
