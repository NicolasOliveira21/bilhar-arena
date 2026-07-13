import { useEffect, useState } from 'react'

interface ChampionScreenProps {
  champion: string
  tournamentName?: string
  sponsors?: Array<{ name?: string; logo?: string }> | null
  onTimeout?: () => void
  timeout?: number // ms before calling onTimeout
}

function Confetti() {
  const [particles] = useState(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 2 + Math.random() * 3,
      color: ['#FFD700', '#00ff95', '#00d4ff', '#bf00ff', '#ff6b35', '#ff3860'][Math.floor(Math.random() * 6)],
      size: 8 + Math.random() * 16,
    }))
  )

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.left}%`,
            top: '-20px',
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            opacity: 0.9,
            animation: `confetti-fall ${p.duration}s ease-in ${p.delay}s infinite`,
            transform: `rotate(${Math.random() * 360}deg)`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

export default function ChampionScreen({ champion, tournamentName, sponsors, onTimeout, timeout = 30000 }: ChampionScreenProps) {
  useEffect(() => {
    if (!onTimeout) return
    const timer = setTimeout(onTimeout, timeout)
    return () => clearTimeout(timer)
  }, [onTimeout, timeout])

  return (
    <div className="flex flex-col items-center justify-center h-full relative">
      <Confetti />

      <div className="text-6xl font-title text-gold mb-6 animate-pulse-neon uppercase tracking-widest">
        CAMPEAO
      </div>

      <div className="text-8xl font-title font-black text-text mb-4 neon-glow">
        {champion}
      </div>

      {tournamentName && (
        <div className="text-3xl text-muted font-body uppercase tracking-wider mb-16">
          {tournamentName}
        </div>
      )}

      {/* Trophy */}
      <div className="text-9xl mb-12">🏆</div>

      {/* Sponsors */}
      {sponsors && sponsors.length > 0 && (
        <div className="flex gap-8 mt-8">
          {sponsors.map((s, i) => (
            <div key={i} className="text-2xl text-muted font-body">
              {s.name}
            </div>
          ))}
        </div>
      )}

      <div className="absolute bottom-12 text-xl text-muted animate-pulse">
        Voltando ao inicio...
      </div>
    </div>
  )
}
