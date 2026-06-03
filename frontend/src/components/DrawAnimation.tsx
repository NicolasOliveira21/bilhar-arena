import { useState, useEffect, useRef } from 'react'
import NeonButton from './NeonButton'

interface Player {
  id: string
  nickname: string
  city?: string
}

interface DrawAnimationProps {
  players: Player[]
  onComplete: (sorted: Player[]) => void
  onClose: () => void
}

export default function DrawAnimation({ players, onComplete, onClose }: DrawAnimationProps) {
  const [phase, setPhase] = useState<'intro' | 'drawing' | 'result' | 'done'>('intro')
  const [currentPlayer, setCurrentPlayer] = useState(0)
  const [drawNumbers, setDrawNumbers] = useState<Map<string, number>>(new Map())
  const [sortedPlayers, setSortedPlayers] = useState<Player[]>([])
  const [pairs, setPairs] = useState<[Player, Player][]>([])
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const introMessages = [
    'Ares informa: iniciando o sorteio oficial do torneio.',
    'Preparando as tampinhas virtuais...',
    'Embaralhando os participantes...',
    '🎱 O sistema de sorteio está pronto!',
  ]
  const [introIdx, setIntroIdx] = useState(0)

  // Intro phase - show messages
  useEffect(() => {
    if (phase !== 'intro') return
    const t = setInterval(() => {
      if (introIdx < introMessages.length - 1) {
        setIntroIdx(i => i + 1)
      } else {
        clearInterval(t)
        setPhase('drawing')
      }
    }, 1200)
    return () => clearInterval(t)
  }, [phase, introIdx])

  // Drawing phase - assign numbers
  useEffect(() => {
    if (phase !== 'drawing') return
    const numbers = new Map<string, number>()
    const used = new Set<number>()
    players.forEach(p => {
      let n: number
      do { n = Math.floor(Math.random() * 900000) + 100000 } while (used.has(n))
      used.add(n)
      numbers.set(p.id, n)
    })
    setDrawNumbers(numbers)

    const sorted = [...players].sort((a, b) => (numbers.get(a.id) || 0) - (numbers.get(b.id) || 0))
    setSortedPlayers(sorted)

    // Form pairs
    const p: [Player, Player][] = []
    for (let i = 0; i < sorted.length; i += 2) {
      if (i + 1 < sorted.length) p.push([sorted[i], sorted[i + 1]])
    }
    setPairs(p)

    // Animate showing each player
    timerRef.current = setInterval(() => {
      setCurrentPlayer(prev => {
        if (prev >= players.length - 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          setTimeout(() => setPhase('result'), 800)
          return prev
        }
        return prev + 1
      })
    }, 600)

    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [phase, players])

  return (
    <div className="fixed inset-0 z-50 bg-bg/95 flex items-center justify-center">
      <div className="max-w-2xl w-full mx-auto p-8 text-center space-y-8">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted hover:text-text transition-colors text-sm font-body"
        >
          Fechar [X]
        </button>

        {/* Intro */}
        {phase === 'intro' && (
          <div className="space-y-6">
            <div className="text-6xl animate-bounce">🎱</div>
            <p className="font-title text-lg text-neon3 animate-pulse-neon">{introMessages[introIdx]}</p>
          </div>
        )}

        {/* Drawing */}
        {phase === 'drawing' && (
          <div className="space-y-6">
            <h2 className="font-title text-sm text-neon3 tracking-wider">SORTEIO EM ANDAMENTO</h2>
            <div className="space-y-2">
              {players.slice(0, currentPlayer + 1).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface border border-neon/20 animate-slide-up"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon3 to-neon2 flex items-center justify-center font-title text-xs text-bg">
                      {p.nickname[0]?.toUpperCase() || '?'}
                    </div>
                    <span className="font-body text-text">{p.nickname}</span>
                  </div>
                  <span className="font-mono text-xl text-gold font-bold">
                    {drawNumbers.get(p.id)?.toString().slice(-3) || '---'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Result */}
        {phase === 'result' && (
          <div className="space-y-6">
            <div className="text-4xl">🎱</div>
            <h2 className="font-title text-lg text-gold">SORTEIO CONCLUÍDO!</h2>
            <p className="text-sm text-muted font-body mb-4">Ares informa: os confrontos foram definidos.</p>

            <div className="space-y-4">
              {pairs.map(([a, b], i) => (
                <div key={i} className="flex items-center justify-center gap-4 p-3 rounded-lg bg-surface border border-border">
                  <span className="font-body font-semibold text-neon">{a.nickname}</span>
                  <span className="font-title text-sm text-muted">VS</span>
                  <span className="font-body font-semibold text-neon2">{b.nickname}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3 justify-center mt-6">
              <NeonButton
                variant="neon"
                onClick={() => {
                  setPhase('done')
                  onComplete(sortedPlayers)
                }}
              >
                Confirmar e Gerar Chave
              </NeonButton>
              <NeonButton variant="danger" onClick={onClose}>
                Cancelar
              </NeonButton>
            </div>
          </div>
        )}

        {/* Done */}
        {phase === 'done' && (
          <div className="space-y-4">
            <div className="text-6xl">🏆</div>
            <p className="font-title text-lg text-gold">Chave gerada com sucesso!</p>
          </div>
        )}
      </div>
    </div>
  )
}
