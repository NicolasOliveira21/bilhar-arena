import { useState, useRef, useEffect } from 'react'
import GlassCard from './GlassCard'
import NeonButton from './NeonButton'
import { tournamentsAPI } from '../services/api'

interface MatchData {
  id: string
  matchOrder: number
  finished: boolean
  isBye: boolean
  nextMatchId?: string
  nextMatchPosition?: string
  playerAId?: string
  playerANickname?: string
  playerACity?: string
  playerBId?: string
  playerBNickname?: string
  playerBCity?: string
  winnerId?: string
  winnerNickname?: string
  playerAScore?: string
  playerBScore?: string
}

interface BracketProps {
  tournamentId: string
  tournamentName: string
  rounds: Record<number, MatchData[]>
  totalRounds: number
  onBracketRefresh?: () => void
  onMatchStart?: (match: MatchData) => void
  onMatchFinish?: (match: MatchData) => void
}

export default function TournamentBracket({ tournamentId, rounds, totalRounds, onBracketRefresh, onMatchStart, onMatchFinish }: BracketProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 })
  const [zoom, setZoom] = useState(1)
  const [selectedMatch, setSelectedMatch] = useState<MatchData | null>(null)
  const [advancing, setAdvancing] = useState(false)

  // Timer state for selected match
  const [matchTimers, setMatchTimers] = useState<Record<string, number>>({})
  const [activeTimers, setActiveTimers] = useState<Record<string, boolean>>({})
  const timerRefs = useRef<Record<string, ReturnType<typeof setInterval>>>({})

  // Get the champion (last match's winner in the final round)
  const finalRound = rounds[totalRounds - 1]
  const champion = finalRound?.[0]?.winnerNickname

  const sortedRoundKeys = Object.keys(rounds).map(Number).sort((a, b) => a - b)

  const getRoundGap = (roundIndex: number) => {
    const matches = rounds[roundIndex]?.length || 1
    return Math.max(80, 480 / matches)
  }

  // Drag to pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return
    setIsDragging(true)
    setDragStart({
      x: e.clientX, y: e.clientY,
      scrollLeft: containerRef.current.scrollLeft,
      scrollTop: containerRef.current.scrollTop,
    })
  }
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return
    containerRef.current.scrollLeft = dragStart.scrollLeft - (e.clientX - dragStart.x)
    containerRef.current.scrollTop = dragStart.scrollTop - (e.clientY - dragStart.y)
  }
  const handleMouseUp = () => setIsDragging(false)

  // Start match timer
  const startMatch = (matchId: string) => {
    setActiveTimers(prev => ({ ...prev, [matchId]: true }))
    setMatchTimers(prev => ({ ...prev, [matchId]: 0 }))
    // Find match data for narration
    const roundKey = sortedRoundKeys.find(k => rounds[k]?.some(m => m.id === matchId))
    if (roundKey !== undefined) {
      const match = rounds[roundKey]?.find(m => m.id === matchId)
      if (match && onMatchStart) onMatchStart(match)
    }
  }

  // Timer effect
  useEffect(() => {
    const interval = setInterval(() => {
      setMatchTimers(prev => {
        const next = { ...prev }
        for (const id of Object.keys(activeTimers)) {
          if (activeTimers[id]) {
            next[id] = (next[id] || 0) + 1
          }
        }
        return next
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [activeTimers])

  // Finish match - advance winner
  const finishMatch = async (matchId: string, winnerNickname: string | undefined) => {
    if (!winnerNickname || !tournamentId) return
    setAdvancing(true)
    try {
      setActiveTimers(prev => ({ ...prev, [matchId]: false }))
      
      // Find match in current rounds data
      const roundKey = sortedRoundKeys.find(k => rounds[k]?.some(m => m.id === matchId))
      if (roundKey === undefined) {
        console.error('Match not found in rounds:', matchId)
        alert('Partida não encontrada. Tente recarregar a página.')
        return
      }
      const match = rounds[roundKey]?.find(m => m.id === matchId)
      if (!match) {
        console.error('Match data not found:', matchId)
        alert('Dados da partida não encontrados.')
        return
      }

      const isPlayerA = match.playerANickname === winnerNickname
      const winnerId = isPlayerA ? match.playerAId : match.playerBId

      const payload: any = { winnerNickname }
      if (winnerId) payload.winnerId = winnerId

      const res = await tournamentsAPI.advanceMatch(tournamentId, matchId, payload)
      if (onMatchFinish && match) onMatchFinish(match)
      if (onBracketRefresh) onBracketRefresh()
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || 'Erro desconhecido'
      console.error('Erro ao avançar partida:', msg)
      alert('Erro: ' + msg)
    } finally {
      setAdvancing(false)
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-4">
      {/* Zoom Controls */}
      <div className="flex items-center justify-end gap-2">
        <span className="text-xs text-muted font-mono mr-auto">
          Total: {totalRounds} rodada(s) | Zoom: {Math.round(zoom * 100)}%
        </span>
        <NeonButton variant="neon2" size="sm" onClick={() => setZoom(z => Math.min(2, z + 0.1))}>+ Zoom</NeonButton>
        <NeonButton variant="neon2" size="sm" onClick={() => setZoom(z => Math.max(0.3, z - 0.1))}>- Zoom</NeonButton>
        <NeonButton variant="neon" size="sm" onClick={() => setZoom(1)}>Reset</NeonButton>
      </div>

      {/* Bracket Tree */}
      <div
        ref={containerRef}
        className="relative overflow-auto border border-border rounded-xl bg-card/50 cursor-grab active:cursor-grabbing select-none"
        style={{ maxHeight: '70vh', minHeight: '300px' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="flex items-start gap-8 p-6 min-w-max" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
          {sortedRoundKeys.map((roundIdx) => {
            const matches = rounds[roundIdx] || []
            const gap = getRoundGap(roundIdx)
            return (
              <div key={roundIdx} className="flex flex-col gap-4">
                <div className="text-center mb-2">
                  <span className="text-[10px] font-title text-neon3 tracking-wider uppercase">
                    {getRoundName(roundIdx, totalRounds)}
                  </span>
                  <span className="text-[9px] font-mono text-muted ml-2">({matches.length} jogos)</span>
                </div>
                {matches.map((match, mi) => (
                  <div key={match.id} className="flex flex-col" style={{ marginTop: mi === 0 ? 0 : `${gap}px` }}>
                    <MatchCard
                      match={match}
                      isFinal={roundIdx === totalRounds - 1}
                      selected={selectedMatch?.id === match.id}
                      timer={matchTimers[match.id] || 0}
                      timerRunning={activeTimers[match.id] || false}
                      onClick={() => setSelectedMatch(match)}
                      onStart={() => startMatch(match.id)}
                      onFinish={(winnerId) => finishMatch(match.id, winnerId)}
                      advancing={advancing}
                    />
                    {roundIdx < totalRounds - 1 && match.nextMatchId && (
                      <div className="flex justify-center mt-1">
                        <div className="w-px h-4 bg-neon3/20" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          })}

          {/* Champion */}
          {champion && (
            <div className="flex flex-col items-center justify-center ml-4 min-h-[200px]">
              <div className="text-[10px] font-title text-gold tracking-wider uppercase mb-2">CAMPEÃO</div>
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gold to-neon4 flex items-center justify-center font-title font-bold text-lg text-bg shadow-gold animate-pulse-neon">
                {champion[0]?.toUpperCase() || '?'}
              </div>
              <p className="font-title text-sm text-gold mt-2 text-center">{champion}</p>
            </div>
          )}
        </div>
      </div>

      {/* Selected Match Actions */}
      {selectedMatch && (
        <GlassCard glow="neon" className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs text-muted font-mono mb-1">
                Partida selecionada
                {matchTimers[selectedMatch.id] !== undefined && activeTimers[selectedMatch.id] && (
                  <span className="ml-2 text-neon2 font-bold">{formatTime(matchTimers[selectedMatch.id])}</span>
                )}
                {selectedMatch.finished && <span className="ml-2 text-gold">✅ Finalizada</span>}
              </p>
              <div className="flex items-center gap-4">
                <span className={`font-body font-semibold ${selectedMatch.winnerId === selectedMatch.playerAId ? 'text-gold' : 'text-text'}`}>
                  {selectedMatch.playerANickname || '---'}
                </span>
                <span className="font-title text-sm text-muted">vs</span>
                <span className={`font-body font-semibold ${selectedMatch.winnerId === selectedMatch.playerBId ? 'text-gold' : 'text-text'}`}>
                  {selectedMatch.playerBNickname || '---'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {!selectedMatch.finished && selectedMatch.playerANickname && selectedMatch.playerBNickname && (
                <>
                  {/* Start / Finish match */}
                  {!activeTimers[selectedMatch.id] ? (
                    <NeonButton variant="neon2" size="sm" onClick={() => startMatch(selectedMatch.id)}>
                      ▶ Iniciar Partida
                    </NeonButton>
                  ) : (
                    <span className="text-xs font-mono text-neon2 animate-pulse mr-2">🔴 AO VIVO</span>
                  )}

                  {/* Winner buttons */}
                  <NeonButton variant="gold" size="sm" onClick={() => finishMatch(selectedMatch.id, selectedMatch.playerANickname!)} loading={advancing}>
                    🏆 {selectedMatch.playerANickname}
                  </NeonButton>
                  <NeonButton variant="gold" size="sm" onClick={() => finishMatch(selectedMatch.id, selectedMatch.playerBNickname!)} loading={advancing}>
                    🏆 {selectedMatch.playerBNickname}
                  </NeonButton>

                  {/* W.O. buttons */}
                  <NeonButton variant="danger" size="sm" onClick={() => finishMatch(selectedMatch.id, selectedMatch.playerANickname!)} loading={advancing}>
                    🚫 W.O. {selectedMatch.playerANickname}
                  </NeonButton>
                  <NeonButton variant="danger" size="sm" onClick={() => finishMatch(selectedMatch.id, selectedMatch.playerBNickname!)} loading={advancing}>
                    🚫 W.O. {selectedMatch.playerBNickname}
                  </NeonButton>
                </>
              )}
              {selectedMatch.finished && selectedMatch.winnerNickname && (
                <span className="text-sm font-body text-gold font-bold">
                  🏆 {selectedMatch.winnerNickname}
                  {activeTimers[selectedMatch.id] && (
                    <span className="text-muted ml-2 font-mono text-xs">
                      ({formatTime(matchTimers[selectedMatch.id] || 0)})
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  )
}

function getRoundName(roundNumber: number, totalRounds: number): string {
  const fromEnd = totalRounds - roundNumber
  switch (fromEnd) {
    case 1: return 'Final'
    case 2: return 'Semifinal'
    case 3: return 'Quartas'
    case 4: return 'Oitavas'
    case 5: return '16 Avos'
    case 6: return '32 Avos'
    case 7: return '64 Avos'
    default: return `${roundNumber + 1}ª Rodada`
  }
}

function MatchCard({ match, isFinal, selected, timer, timerRunning, onClick, onStart, onFinish, advancing }: {
  match: MatchData
  isFinal: boolean
  selected: boolean
  timer: number
  timerRunning: boolean
  onClick: () => void
  onStart: () => void
  onFinish: (winnerId: string | undefined) => void
  advancing: boolean
}) {
  const hasPlayers = match.playerANickname || match.playerBNickname

  if (!hasPlayers && match.isBye) {
    return <div className="w-48 p-2 rounded-lg border border-dashed border-border/50 opacity-40 cursor-default">
      <p className="text-[10px] text-muted text-center font-mono">BYE</p>
    </div>
  }

  const isAWin = match.winnerId === match.playerAId
  const isBWin = match.winnerId === match.playerBId

  return (
    <div onClick={onClick} className={`
      w-48 rounded-lg border transition-all cursor-pointer
      ${isFinal ? 'border-gold/40 bg-gold/5 hover:border-gold/60' :
        match.finished ? 'border-neon/30 bg-neon/5 hover:border-neon/50' :
        'border-border bg-surface hover:border-neon2/30'}
      ${selected ? 'ring-1 ring-neon' : ''}
    `}>
      <div className={`flex items-center gap-2 px-3 py-1.5 ${isAWin ? 'bg-neon/10' : ''}`}>
        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isAWin ? 'bg-gold' : match.playerANickname ? 'bg-neon' : 'bg-border'}`} />
        <span className={`font-body text-xs flex-1 truncate ${isAWin ? 'text-gold font-semibold' : 'text-text'}`}>
          {match.playerANickname || (match.isBye ? 'BYE' : '---')}
        </span>
        {timerRunning && <span className="font-mono text-[9px] text-neon2 animate-pulse">{formatTimer(timer)}</span>}
      </div>

      {match.playerANickname && match.playerBNickname && <div className="h-px bg-border/50 mx-3" />}

      {match.playerBNickname && (
        <div className={`flex items-center gap-2 px-3 py-1.5 ${isBWin ? 'bg-neon/10' : ''} rounded-b-lg`}>
          <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isBWin ? 'bg-gold' : 'bg-neon2'}`} />
          <span className={`font-body text-xs flex-1 truncate ${isBWin ? 'text-gold font-semibold' : 'text-text'}`}>
            {match.playerBNickname}
          </span>
        </div>
      )}
    </div>
  )
}

function formatTimer(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}
