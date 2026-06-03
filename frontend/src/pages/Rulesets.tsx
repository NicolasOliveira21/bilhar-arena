import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import NeonInput from '../components/NeonInput'
import { rulesetsAPI } from '../services/api'

interface Ruleset {
  id: number
  name: string
  description?: string
  targetScore?: number
  foulLimit?: number
  createdAt?: string
}

export default function Rulesets() {
  const [rulesets, setRulesets] = useState<Ruleset[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', targetScore: 5, foulLimit: 5 })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const user = localStorage.getItem('user')

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await rulesetsAPI.list()
        setRulesets(Array.isArray(res.data) ? res.data : [])
      } catch {
        setRulesets([])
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
      const res = await rulesetsAPI.create(form)
      setRulesets((prev) => [...prev, res.data])
      setShowForm(false)
      setForm({ name: '', description: '', targetScore: 5, foulLimit: 5 })
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao criar regras.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-neon4 tracking-wider">
            <span className="text-muted">// </span>REGRAS
          </h1>
          <p className="text-muted font-body mt-1">Conjuntos de regras para as partidas</p>
        </div>
        {user && (
          <NeonButton variant="neon4" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancelar' : 'Nova Regra'}
          </NeonButton>
        )}
      </div>

      {/* Create Form */}
      {showForm && (
        <GlassCard glow="neon4">
          <h3 className="font-title text-sm text-neon4 tracking-wider uppercase mb-4">Criar Conjunto de Regras</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">
                {error}
              </div>
            )}
            <NeonInput
              label="Nome"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Ex: Sinuca Brasileira"
              required
            />
            <NeonInput
              label="Descrição"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Descrição das regras..."
            />
            <div className="grid grid-cols-2 gap-4">
              <NeonInput
                label="Pontuação alvo"
                type="number"
                value={form.targetScore}
                onChange={(e) => setForm((p) => ({ ...p, targetScore: Number(e.target.value) }))}
                min={1}
              />
              <NeonInput
                label="Limite de faltas"
                type="number"
                value={form.foulLimit}
                onChange={(e) => setForm((p) => ({ ...p, foulLimit: Number(e.target.value) }))}
                min={1}
              />
            </div>
            <NeonButton type="submit" variant="neon4" loading={submitting}>
              Salvar Regras
            </NeonButton>
          </form>
        </GlassCard>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-xl p-6 animate-pulse">
              <div className="h-5 bg-border rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : rulesets.length === 0 ? (
        <GlassCard className="text-center py-16">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="font-title text-lg text-text mb-2">Nenhuma regra cadastrada</h3>
          <p className="text-muted font-body">Crie o primeiro conjunto de regras para as partidas.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rulesets.map((rule) => (
            <GlassCard key={rule.id} glow="neon4" hover>
              <h3 className="font-body font-bold text-text text-lg">{rule.name}</h3>
              {rule.description && (
                <p className="text-sm text-muted mt-1">{rule.description}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-xs font-mono text-muted">
                <span>Meta: <span className="text-neon4">{rule.targetScore}</span></span>
                <span>Faltas: <span className="text-danger">{rule.foulLimit}</span></span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
