import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import AresNarration from '../components/AresNarration'
import { matchesAPI } from '../services/api'

interface MatchEventDTO {
  id: string
  eventType: string
  playerId?: string
  playerNickname?: string
  ballNumber?: number
  penaltyType?: string
  penaltyValue?: number
  description?: string
}

interface MatchResponse {
  id: string
  mode: string
  rulesetId?: string
  rulesetName?: string
  player1Id: string
  player1Nickname: string
  player2Id: string
  player2Nickname: string
  winnerId?: string
  winnerNickname?: string
  scores?: string
  fouls?: number
  duration?: number
  startedAt: string
  finishedAt?: string
  finished: boolean
  events: MatchEventDTO[]
  currentPlayerId?: string
  currentPlayerNickname?: string
}

function parseScore(scores: string | undefined, playerNum: 1 | 2): number {
  if (!scores) return 0
  const parts = scores.split('x')
  if (parts.length !== 2) return 0
  return parseInt(playerNum === 1 ? parts[0] : parts[1]) || 0
}

export default function LiveMatch() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [match, setMatch] = useState<MatchResponse | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [finishing, setFinishing] = useState(false)
  const [score1, setScore1] = useState(0)
  const [score2, setScore2] = useState(0)
  const [narrationKey, setNarrationKey] = useState(0)
  const [eventCounter, setEventCounter] = useState(0)

  // Timer
  const [elapsed, setElapsed] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  // Fetch match
  const fetchMatch = async () => {
    if (!id) return
    try {
      const res = await matchesAPI.getById(id)
      setMatch(res.data as MatchResponse)
    } catch {
      setError('Partida não encontrada.')
    }
  }

  useEffect(() => {
    async function init() {
      if (!id) return
      try {
        const res = await matchesAPI.getById(id)
        const data = res.data as MatchResponse
        setMatch(data)
        setScore1(parseScore(data.scores, 1))
        setScore2(parseScore(data.scores, 2))
        if (!data.finished && data.startedAt) {
          const start = new Date(data.startedAt).getTime()
          setElapsed(Math.floor((Date.now() - start) / 1000))
          setTimerRunning(true)
        }
      } catch {
        setError('Partida não encontrada.')
      } finally {
        setLoading(false)
      }
    }
    init()

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [id])

  // Timer tick
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [timerRunning])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  // Score actions
  const addScore = async (playerNum: 1 | 2, points: number = 1) => {
    if (!match || !id) return
    const playerId = playerNum === 1 ? match.player1Id : match.player2Id
    try {
      await matchesAPI.addEvent(id, {
        eventType: 'BALL_POCKETED',
        playerId,
        description: `${points} bola(s)`,
      })
      if (playerNum === 1) setScore1((s) => s + points)
      else setScore2((s) => s + points)
      setEventCounter((c) => c + 1)
      fetchMatch()
    } catch {
      // silent
    }
  }

  const addFoul = async (playerNum: 1 | 2) => {
    if (!match || !id) return
    const playerId = playerNum === 1 ? match.player1Id : match.player2Id
    try {
      await matchesAPI.addEvent(id, {
        eventType: 'FOUL',
        playerId,
        description: 'Falta',
      })
      setEventCounter((c) => c + 1)
      fetchMatch()
    } catch {
      // silent
    }
  }

  const addPenalty = async (playerNum: 1 | 2, type: 'DIRETA' | 'INDIRETA') => {
    if (!match || !id) return
    const playerId = playerNum === 1 ? match.player1Id : match.player2Id
    try {
      await matchesAPI.addEvent(id, {
        eventType: 'PENALTY',
        playerId,
        penaltyType: type,
        description: type === 'DIRETA' ? 'Falta direta (+2)' : 'Falta indireta (+1)',
      })
      setEventCounter((c) => c + 1)
      fetchMatch()
    } catch {
      // silent
    }
  }

  const addPrego = async (playerNum: 1 | 2) => {
    if (!match || !id) return
    const playerId = playerNum === 1 ? match.player1Id : match.player2Id
    try {
      await matchesAPI.addEvent(id, {
        eventType: 'PREGO',
        playerId,
        description: 'Prego',
      })
      setEventCounter((c) => c + 1)
      fetchMatch()
    } catch {
      // silent
    }
  }

  const addTimeout = async () => {
    if (!match || !id) return
    try {
      await matchesAPI.addEvent(id, {
        eventType: 'TIMEOUT',
        description: 'Timeout',
      })
      setTimerRunning(false)
      setEventCounter((c) => c + 1)
      fetchMatch()
    } catch {
      // silent
    }
  }

  const resumeTimer = () => {
    setTimerRunning(true)
  }

  const handleFinish = async () => {
    if (!match || !id) return
    const s1 = score1
    const s2 = score2
    const winnerId = s1 > s2 ? match.player1Id : s2 > s1 ? match.player2Id : undefined
    if (!winnerId) {
      setError('Empate — defina um vencedor manualmente.')
      return
    }
    setFinishing(true)
    try {
      await matchesAPI.finish(id, {
        winnerId,
        scores: `${s1}x${s2}`,
      })
      setTimerRunning(false)
      fetchMatch()
      setNarrationKey((k) => k + 1)
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Erro ao finalizar.'
      setError(msg)
    } finally {
      setFinishing(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-8 bg-border rounded w-48" />
        <div className="h-96 bg-card rounded-xl" />
      </div>
    )
  }

  if (error && !match) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4 text-muted font-title">?</div>
        <h2 className="font-title text-2xl text-text mb-2">Partida não encontrada</h2>
        <p className="text-muted font-body mb-6">{error}</p>
        <NeonButton variant="neon" onClick={() => navigate('/')}>Voltar ao Dashboard</NeonButton>
      </div>
    )
  }

  if (!match) return null

  const isLive = !match.finished
  const isFinished = match.finished

  // Turn indicator logic
  const isP1Turn = isLive && match.currentPlayerId === match.player1Id
  const isP2Turn = isLive && match.currentPlayerId === match.player2Id
  const turnDefined = isLive && !!match.currentPlayerId

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-neon tracking-wider">
            <span className="text-muted">// </span>PARTIDA
          </h1>
          <p className="text-muted font-body text-sm mt-1">
            {match.mode === 'RAPIDO' ? 'Modo Rápido' : 'Modo Completo'}
            {match.rulesetName && ` · ${match.rulesetName}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isLive && (
            <GlassCard className="px-4 py-2 flex items-center gap-2">
              <svg className={`w-4 h-4 ${timerRunning ? 'text-neon2' : 'text-warning'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className={`font-mono text-lg font-bold ${timerRunning ? 'text-neon2' : 'text-warning animate-pulse'}`}>
                {formatTime(elapsed)}
              </span>
              {!timerRunning && (
                <NeonButton variant="warning" size="sm" onClick={resumeTimer}>
                  <svg className="w-3 h-3 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  </svg>
                  Retomar
                </NeonButton>
              )}
            </GlassCard>
          )}
        </div>
      </div>

      {/* Scoreboard */}
      <GlassCard className="relative overflow-hidden p-8">
        <div className="absolute inset-0 bg-gradient-to-r from-neon/5 via-transparent to-neon2/5 pointer-events-none" />
        {isLive && (
          <div className="absolute top-0 right-0 px-4 py-1 bg-neon text-bg text-xs font-mono font-bold rounded-bl-xl">
            AO VIVO
          </div>
        )}
        {isFinished && (
          <div className="absolute top-0 right-0 px-4 py-1 bg-muted text-text text-xs font-mono font-bold rounded-bl-xl">
            FINALIZADA
          </div>
        )}

        <div className="relative z-10">
          {/* Main Score */}
          <div className="flex items-center justify-center gap-8 md:gap-16 mb-8">
            {/* Player 1 */}
            <div className="text-center flex-1">
              <div className={`w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center font-title font-bold text-xl text-bg transition-all duration-300 ${isP1Turn ? 'bg-gradient-to-br from-neon to-neon2 shadow-[0_0_16px_rgba(0,255,136,0.4)] ring-2 ring-neon/50 animate-pulse' : 'bg-gradient-to-br from-neon to-neon2'}`}>
                {match.player1Nickname[0]?.toUpperCase() || '?'}
              </div>
              {isP1Turn && (
                <span className="inline-block mb-1 px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest uppercase bg-neon/20 text-neon border border-neon/40 rounded-full animate-pulse">
                  SUA VEZ
                </span>
              )}
              <h2 className={`font-title text-lg md:text-xl ${score1 > score2 ? 'text-neon' : 'text-text'}`}>
                {match.player1Nickname}
              </h2>
            </div>

            {/* Score */}
            <div className="text-center">
              <div className="flex items-center gap-4 md:gap-8">
                <span className={`font-mono text-6xl md:text-8xl font-bold ${score1 > score2 ? 'text-neon' : 'text-text'}`}>
                  {score1}
                </span>
                <span className="font-title text-3xl md:text-4xl text-muted">x</span>
                <span className={`font-mono text-6xl md:text-8xl font-bold ${score2 > score1 ? 'text-neon2' : 'text-text'}`}>
                  {score2}
                </span>
              </div>
            </div>

            {/* Player 2 */}
            <div className="text-center flex-1">
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-neon2 to-neon3 flex items-center justify-center font-title font-bold text-xl text-bg">
                {match.player2Nickname[0]?.toUpperCase() || '?'}
              </div>
              <h2 className={`font-title text-lg md:text-xl ${score2 > score1 ? 'text-neon2' : 'text-text'}`}>
                {match.player2Nickname}
              </h2>
            </div>
          </div>

          {/* Action Buttons — only for COMPLETO mode live matches */}
          {isLive && match.mode === 'COMPLETO' && (
            <div className="flex flex-col items-center gap-5">
              {/* Score buttons row */}
              <div className="flex items-center gap-4">
                {/* Player 1 score actions */}
                <div className="flex gap-2">
                  <NeonButton variant="neon" size="lg" onClick={() => addScore(1)}>+1</NeonButton>
                  <NeonButton variant="neon" size="lg" onClick={() => addScore(1, 2)}>+2</NeonButton>
                  <NeonButton variant="neon" size="lg" onClick={() => addScore(1, 3)}>+3</NeonButton>
                </div>

                <span className="text-muted font-title text-xs tracking-wider uppercase px-2">PLACAR</span>

                {/* Player 2 score actions */}
                <div className="flex gap-2">
                  <NeonButton variant="neon2" size="lg" onClick={() => addScore(2)}>+1</NeonButton>
                  <NeonButton variant="neon2" size="lg" onClick={() => addScore(2, 2)}>+2</NeonButton>
                  <NeonButton variant="neon2" size="lg" onClick={() => addScore(2, 3)}>+3</NeonButton>
                </div>
              </div>

              {/* Infractions row */}
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <NeonButton variant="danger" size="md" onClick={() => addFoul(1)}>Falta P1</NeonButton>
                <NeonButton variant="danger" size="md" onClick={() => addFoul(2)}>Falta P2</NeonButton>
                <span className="text-muted font-title text-xs tracking-wider uppercase">·</span>
                <NeonButton variant="gold" size="sm" onClick={() => addPenalty(1, 'DIRETA')}>+2 P1</NeonButton>
                <NeonButton variant="gold" size="sm" onClick={() => addPenalty(2, 'DIRETA')}>+2 P2</NeonButton>
                <NeonButton variant="gold" size="sm" onClick={() => addPenalty(1, 'INDIRETA')}>+1 P1</NeonButton>
                <NeonButton variant="gold" size="sm" onClick={() => addPenalty(2, 'INDIRETA')}>+1 P2</NeonButton>
              </div>

              {/* Special events row */}
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <NeonButton variant="neon3" size="md" onClick={() => addPrego(1)}>
                  <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Prego P1
                </NeonButton>
                <NeonButton variant="neon3" size="md" onClick={() => addPrego(2)}>
                  <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Prego P2
                </NeonButton>
                <span className="text-muted font-title text-xs tracking-wider uppercase">·</span>
                <NeonButton variant="warning" size="md" onClick={addTimeout}>
                  <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Timeout
                </NeonButton>
              </div>

              {/* Finish button */}
              <div className="pt-2">
                <NeonButton variant="gold" size="lg" onClick={handleFinish} loading={finishing}>
                  Finalizar Partida
                </NeonButton>
              </div>
            </div>
          )}

          {/* RAPIDO mode — already finished, just show result */}
          {isLive && match.mode === 'RAPIDO' && (
            <div className="text-center py-4">
              <p className="text-muted font-body">
                Partida em modo rápido — aguardando finalização.
              </p>
              <NeonButton variant="gold" size="md" onClick={handleFinish} loading={finishing} className="mt-4">
                Finalizar Partida
              </NeonButton>
            </div>
          )}

          {isFinished && (
            <div className="text-center py-4">
              {match.winnerNickname ? (
                <p className="font-title text-2xl text-gold animate-pulse-neon">
                  {match.winnerNickname} VENCEU!
                </p>
              ) : (
                <p className="font-title text-2xl text-muted">EMPATE</p>
              )}
              <NeonButton variant="neon" size="sm" className="mt-4" onClick={() => navigate('/')}>
                Voltar ao Dashboard
              </NeonButton>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Ares Narration */}
      <AresNarration
        matchId={id}
        autoUpdate={isLive}
        interval={10000}
        personality="entusiasta"
        forceRefresh={narrationKey}
        eventKey={eventCounter}
      />

      {/* Error */}
      {error && (
        <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">
          {error}
        </div>
      )}

      {/* Events Timeline */}
      <div>
        <h3 className="font-title text-xs text-neon tracking-wider uppercase mb-3">
          Eventos
        </h3>
        <GlassCard className="max-h-80 overflow-y-auto">
          {match.events.length === 0 ? (
            <p className="text-muted/50 text-sm text-center py-8 italic font-body">
              Nenhum evento registrado ainda.
            </p>
          ) : (
            <div className="space-y-2">
              {match.events.map((event) => {
                const isFoulOrPenalty = event.eventType === 'FOUL' || event.eventType === 'PENALTY'
                const isPrego = event.eventType === 'PREGO'
                const isTimeout = event.eventType === 'TIMEOUT'

                let dotColor = 'bg-neon'
                let textColor = 'text-text'
                if (isFoulOrPenalty) {
                  dotColor = 'bg-danger'
                  textColor = 'text-danger'
                } else if (isPrego) {
                  dotColor = 'bg-neon3'
                  textColor = 'text-neon3'
                } else if (isTimeout) {
                  dotColor = 'bg-muted'
                  textColor = 'text-muted'
                }

                return (
                  <div
                    key={event.id}
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${dotColor}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-body ${textColor}`}>
                        {event.playerNickname && `${event.playerNickname}: `}
                        {event.description || event.eventType}
                      </p>
                      <p className="text-[10px] text-muted font-mono">
                        {event.ballNumber && `Bola ${event.ballNumber}`}
                        {event.ballNumber && event.penaltyValue && ' · '}
                        {event.penaltyValue && `+${event.penaltyValue} penalidade`}
                        {event.penaltyType && ` (${event.penaltyType})`}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
