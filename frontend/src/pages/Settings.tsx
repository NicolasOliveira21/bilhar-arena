import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import NeonInput from '../components/NeonInput'

export default function Settings() {
  const navigate = useNavigate()
  const [user, setUser] = useState<any>(null)

  const [aresPersonality, setAresPersonality] = useState('entusiasta')
  const [aresAutoNarrate, setAresAutoNarrate] = useState(true)
  const [aresInterval, setAresInterval] = useState(15000)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      try {
        const u = JSON.parse(stored)
        setUser(u)
      } catch {
        setUser(null)
      }
    }

    // Load saved settings
    const savedPersonality = localStorage.getItem('ares_personality')
    const savedAuto = localStorage.getItem('ares_auto_narrate')
    const savedInterval = localStorage.getItem('ares_interval')

    if (savedPersonality) setAresPersonality(savedPersonality)
    if (savedAuto !== null) setAresAutoNarrate(savedAuto === 'true')
    if (savedInterval) setAresInterval(Number(savedInterval))
  }, [])

  const saveSettings = () => {
    localStorage.setItem('ares_personality', aresPersonality)
    localStorage.setItem('ares_auto_narrate', String(aresAutoNarrate))
    localStorage.setItem('ares_interval', String(aresInterval))
    alert('Configurações salvas!')
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">⚙️</div>
        <h2 className="font-title text-2xl text-text mb-2">Faça login para acessar as configurações</h2>
        <p className="text-muted font-body mb-6">Personalize sua experiência no Bilhar Arena.</p>
        <NeonButton variant="neon" onClick={() => navigate('/login')}>Entrar</NeonButton>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-title text-2xl text-neon tracking-wider">
          <span className="text-muted">// </span>CONFIGURAÇÕES
        </h1>
        <p className="text-muted font-body mt-1">Personalize sua experiência</p>
      </div>

      {/* Profile */}
      <GlassCard>
        <h3 className="font-title text-sm text-neon tracking-wider uppercase mb-4">Perfil</h3>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-neon to-neon2 flex items-center justify-center font-title text-xl text-bg">
            {(user.displayName || user.username)[0].toUpperCase()}
          </div>
          <div>
            <p className="font-body font-semibold text-text text-lg">{user.displayName || user.username}</p>
            <p className="text-sm text-muted">@{user.username}</p>
            {user.email && <p className="text-xs text-muted/50">{user.email}</p>}
          </div>
        </div>
      </GlassCard>

      {/* Ares Configuration */}
      <GlassCard glow="neon3">
        <h3 className="font-title text-sm text-neon3 tracking-wider uppercase mb-6">
          🤖 Configurações do Ares
        </h3>

        <div className="space-y-6">
          {/* Personality */}
          <div className="space-y-3">
            <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
              Personalidade do Ares
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'entusiasta', label: 'Entusiasta', desc: 'Narração empolgada e positiva' },
                { value: 'sarcastico', label: 'Sarcástico', desc: 'Comentários irônicos e divertidos' },
                { value: 'mestre', label: 'Mestre', desc: 'Tom sério e respeitoso de mestre' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setAresPersonality(opt.value)}
                  className={`flex-1 min-w-[150px] p-4 rounded-xl border text-left transition-all ${
                    aresPersonality === opt.value
                      ? 'bg-neon3/10 border-neon3/40 text-neon3'
                      : 'bg-surface border-border text-muted hover:border-neon3/20'
                  }`}
                >
                  <p className="font-body font-semibold">{opt.label}</p>
                  <p className="text-xs mt-1 opacity-70">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Auto narrate toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border">
            <div>
              <p className="font-body font-semibold text-text">Narração Automática</p>
              <p className="text-xs text-muted mt-0.5">Atualizar narração automaticamente durante partidas</p>
            </div>
            <button
              onClick={() => setAresAutoNarrate(!aresAutoNarrate)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                aresAutoNarrate ? 'bg-neon3' : 'bg-border'
              }`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                aresAutoNarrate ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {/* Interval */}
          {aresAutoNarrate && (
            <div className="space-y-2">
              <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
                Intervalo de narração (segundos)
              </label>
              <NeonInput
                type="range"
                min={5}
                max={60}
                value={aresInterval / 1000}
                onChange={(e) => setAresInterval(Number(e.target.value) * 1000)}
              />
              <div className="flex justify-between text-xs text-muted font-mono">
                <span>5s</span>
                <span className="text-neon3">{aresInterval / 1000}s</span>
                <span>60s</span>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Theme info */}
      <GlassCard>
        <h3 className="font-title text-sm text-neon2 tracking-wider uppercase mb-4">🎨 Tema</h3>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0a0a0f] border border-border" title="bg" />
            <div className="w-8 h-8 rounded-lg bg-[#00ff95]" title="neon" />
            <div className="w-8 h-8 rounded-lg bg-[#00d4ff]" title="neon2" />
            <div className="w-8 h-8 rounded-lg bg-[#bf00ff]" title="neon3" />
            <div className="w-8 h-8 rounded-lg bg-[#ff6b35]" title="neon4" />
            <div className="w-8 h-8 rounded-lg bg-[#ffd700]" title="gold" />
          </div>
          <p className="text-sm text-muted font-body">
            Cyberpunk Neon — tema escuro com cores neon vibrantes.
          </p>
        </div>
      </GlassCard>

      {/* Save */}
      <GlassCard>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted font-body">As configurações são salvas localmente no navegador.</p>
          <NeonButton variant="neon" onClick={saveSettings}>
            Salvar Configurações
          </NeonButton>
        </div>
      </GlassCard>
    </div>
  )
}
