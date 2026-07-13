import { useState, useEffect, useRef, useCallback } from 'react'
import GlassCard from './GlassCard'
import { aresAPI } from '../services/api'

interface AresNarrationProps {
  matchId?: number | string
  autoUpdate?: boolean
  interval?: number
  customText?: string
  personality?: string
  compact?: boolean
  forceRefresh?: number
  eventKey?: number
}

const WELCOME_PHRASES = [
  'Bem-vindo ao Bilhar Arena. Onde cada tacada conta e cada partida entra para a história.',
  'Bem-vindo ao Bilhar Arena. Prepare seu taco, ajuste sua estratégia e boa sorte.',
  'Bem-vindo ao Bilhar Arena. O palco está montado, as bolas estão na mesa e a próxima vitória pode ser sua.',
  'Bem-vindo ao Bilhar Arena. Do jogo entre amigos aos grandes torneios.',
  'Bem-vindo ao Bilhar Arena. Sua partida, suas regras, sua história.',
]

const ARES_ENTRY_PHRASES = [
  'Olá. Eu sou Ares, seu assistente virtual. Estou pronto para acompanhar suas partidas, estatísticas e conquistas.',
  'Ares conectado. Sistemas de ranking, partidas e estatísticas carregados com sucesso.',
  'Saudações, jogador. Eu sou Ares. Que suas tacadas sejam precisas e suas estratégias eficientes.',
]

const EFFECT_PHRASES = [
  'Toda bola tem um destino. Toda tacada tem uma consequência.',
  'A habilidade abre caminhos. A estratégia conquista vitórias.',
  'Nem sempre vence quem bate mais forte. Muitas vezes vence quem pensa melhor.',
  'Uma mesa de bilhar revela mais do que pontaria. Revela paciência, visão e controle.',
  'Os campeões contam vitórias. As lendas contam histórias.',
  'A próxima tacada pode mudar toda a partida.',
  'Entre o erro e o acerto existe apenas uma decisão.',
  'Grandes partidas começam com uma única bola.',
]

const MATCH_START_PHRASES = [
  'Partida iniciada. Boa sorte aos competidores.',
  'Cronômetro iniciado. Que vença o melhor estrategista.',
  'As bolas estão posicionadas. O jogo começou.',
  'Ares informa: partida iniciada. Atenção à bola branca.',
  'Novo confronto registrado. O ranking está observando.',
]

const CYBERPUNK_PHRASES = [
  'Sistema online. Arena carregada. Jogadores identificados.',
  'Ares operacional. Todos os módulos estão ativos.',
  'Conexão estabelecida. Bem-vindo à Arena.',
  'Analisando estatísticas. Calculando probabilidades. Boa partida.',
  'Dados sincronizados. Ranking atualizado. A Arena está pronta.',
  'Entrando no modo competição.',
]

export default function AresNarration({
  matchId,
  autoUpdate = false,
  interval = 15000,
  customText,
  personality = 'entusiasta',
  compact = false,
  forceRefresh = 0,
  eventKey = 0,
}: AresNarrationProps) {
  const [text, setText] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [hasSpokenWelcome, setHasSpokenWelcome] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval>>()
  const lastSpokenRef = useRef('')
  const lastEventKeyRef = useRef(0)
  const lastForceRefreshRef = useRef(0)
  const speechTimeoutRef = useRef<ReturnType<typeof setTimeout>>()
  const userInteractedRef = useRef(false)
  const welcomeTextRef = useRef('')
  const pendingSpeakRef = useRef<string | null>(null)

  // Track user interaction (click/touch/keyboard) to allow speechSynthesis
  useEffect(() => {
    const handler = () => {
      if (!userInteractedRef.current) {
        userInteractedRef.current = true
        // Speak any pending message
        if (pendingSpeakRef.current) {
          const msg = pendingSpeakRef.current
          pendingSpeakRef.current = null
          // Small delay to let the browser process the gesture
          setTimeout(() => doSpeak(msg), 100)
        }
      }
    }
    document.addEventListener('click', handler, { once: true })
    document.addEventListener('touchstart', handler, { once: true })
    document.addEventListener('keydown', handler, { once: true })
    return () => {
      document.removeEventListener('click', handler)
      document.removeEventListener('touchstart', handler)
      document.removeEventListener('keydown', handler)
    }
  }, [])

  const pickRandom = (arr: string[], exclude?: string): string => {
    const filtered = exclude ? arr.filter(p => p !== exclude) : arr
    return filtered[Math.floor(Math.random() * filtered.length)] || arr[0]
  }

  const doSpeak = useCallback((message: string) => {
    if (!voiceEnabled || !message) return
    if (message === lastSpokenRef.current) return
    if (speechTimeoutRef.current) return

    lastSpokenRef.current = message

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(message)
      utterance.lang = 'pt-BR'
      utterance.rate = 0.82
      utterance.pitch = 0.90
      const voices = window.speechSynthesis.getVoices()
      const ptVoice = voices.find(v => v.lang.startsWith('pt'))
      if (ptVoice) utterance.voice = ptVoice
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => {
        setIsSpeaking(false)
        if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current)
        speechTimeoutRef.current = setTimeout(() => {
          speechTimeoutRef.current = undefined
        }, 3000)
      }
      utterance.onerror = () => {
        setIsSpeaking(false)
        speechTimeoutRef.current = undefined
      }
      window.speechSynthesis.speak(utterance)
    }
  }, [voiceEnabled])

  const speak = useCallback((message: string) => {
    if (!voiceEnabled || !message) return

    // Only speak if user has interacted with the page (Chrome policy)
    if (!userInteractedRef.current) {
      pendingSpeakRef.current = message
      return
    }

    doSpeak(message)
  }, [voiceEnabled, doSpeak])

  // Welcome phrase on mount (only text, no auto-speech)
  useEffect(() => {
    if (matchId || hasSpokenWelcome) return

    const isEntry = Math.random() < 0.3
    const welcome = pickRandom(WELCOME_PHRASES)
    const entry = pickRandom(ARES_ENTRY_PHRASES)
    const effect = pickRandom(EFFECT_PHRASES)
    const cyber = pickRandom(CYBERPUNK_PHRASES)

    const rand = Math.random()
    let msg: string
    if (rand < 0.4) msg = welcome
    else if (rand < 0.7) msg = entry
    else if (rand < 0.9) msg = effect
    else msg = cyber

    setText(msg)
    welcomeTextRef.current = msg
    if (userInteractedRef.current) {
      speak(msg)
    } else {
      pendingSpeakRef.current = msg
    }
    setHasSpokenWelcome(true)
  }, [matchId, hasSpokenWelcome, speak])

  // Match start phrase — show text immediately, speak only after interaction
  useEffect(() => {
    if (!matchId) return
    if (lastForceRefreshRef.current === -1) return
    lastForceRefreshRef.current = -1

    const msg = pickRandom(MATCH_START_PHRASES)
    setText(msg)
    // Don't auto-speak match start — wait for user to click
    if (userInteractedRef.current) {
      speak(msg)
    } else {
      pendingSpeakRef.current = msg
    }
  }, [matchId, speak])

  // Narration fetch for visual update (silent — no speech)
  useEffect(() => {
    if (!matchId) {
      return
    }

    const fetchNarration = async () => {
      try {
        const isTournament = typeof matchId === 'string' && matchId.startsWith('tournament-')
        const realId: string = isTournament
          ? (matchId as string).replace('tournament-', '')
          : String(matchId)
        const res = isTournament
          ? await aresAPI.narrateTournament(realId)
          : await aresAPI.narrate(realId)
        const narrationText = res.data.narration || res.data.text || ''
        if (narrationText) {
          setText(narrationText)
        }
      } catch {
        // silent
      }
    }

    fetchNarration()

    if (autoUpdate) {
      pollRef.current = setInterval(fetchNarration, interval)
      return () => {
        if (pollRef.current) clearInterval(pollRef.current)
      }
    }
  }, [matchId, autoUpdate, interval, text, hasSpokenWelcome])

  // Speak on event (ball pocketed, foul, penalty — user action)
  useEffect(() => {
    if (!matchId || eventKey === 0) return
    if (eventKey === lastEventKeyRef.current) return
    lastEventKeyRef.current = eventKey

    // Skip for tournament matches — handled by customText
    const isTournament = typeof matchId === 'string' && matchId.startsWith('tournament-')
    if (isTournament) return

    const fetchAndSpeak = async () => {
      try {
        const res = await aresAPI.narrate(matchId)
        const narrationText = res.data.narration || res.data.lastEvent || res.data.text || ''
        if (narrationText && narrationText !== lastSpokenRef.current) {
          setText(narrationText)
          speak(narrationText) // eventKey is user-triggered, OK to speak
        }
      } catch {
        // silent
      }
    }
    fetchAndSpeak()
  }, [eventKey, matchId, speak])

  // Speak on match finish / bracket change (forceRefresh is user-triggered via button click)
  useEffect(() => {
    if (!matchId || forceRefresh === 0) return
    if (forceRefresh === lastForceRefreshRef.current) return
    lastForceRefreshRef.current = forceRefresh

    const fetchAndSpeak = async () => {
      try {
        const isTournament = typeof matchId === 'string' && matchId.startsWith('tournament-')
        const realId = isTournament ? matchId.replace('tournament-', '') : String(matchId)
        const res = isTournament
          ? await aresAPI.narrateTournament(realId as string)
          : await aresAPI.narrate(realId)
        const narrationText = res.data.narration || res.data.text || ''
        if (narrationText && narrationText !== lastSpokenRef.current) {
          setText(narrationText)
          // No SPEAK for tournament — customText effect handles match-specific speech.
          // For regular matches the user clicked 🏆 so it's OK to speak.
          if (!isTournament) speak(narrationText)
        }
      } catch {
        // silent
      }
    }
    fetchAndSpeak()
  }, [forceRefresh, matchId, speak])

  // Speak custom text when provided (external trigger)
  useEffect(() => {
    if (!customText || customText === lastSpokenRef.current) return
    setText(customText)
    speak(customText)
  }, [customText, speak])

  const toggleVoice = () => {
    if (voiceEnabled) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
    setVoiceEnabled(!voiceEnabled)
  }

  // Speak pending message when user first interacts
  useEffect(() => {
    if (userInteractedRef.current && pendingSpeakRef.current) {
      const msg = pendingSpeakRef.current
      pendingSpeakRef.current = null
      doSpeak(msg)
    }
  }, [userInteractedRef.current, doSpeak])

  if (compact) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <button onClick={toggleVoice} className="text-neon3 font-title text-xs hover:underline">
          ARES {voiceEnabled ? '🔊' : '🔇'}
        </button>
        <p className="font-body italic text-text">
          &ldquo;{text}&rdquo;
        </p>
      </div>
    )
  }

  return (
    <GlassCard className={`relative overflow-hidden`} glow="neon3">
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-neon3 to-transparent" />
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className={`
            w-12 h-12 rounded-xl bg-gradient-to-br from-neon3 to-neon2
            flex items-center justify-center font-title font-bold text-lg text-bg
            ${isSpeaking ? 'animate-glow' : ''}
          `}>
            AI
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <button
              onClick={toggleVoice}
              className="font-title text-xs text-neon3 tracking-wider uppercase hover:underline"
              title={voiceEnabled ? 'Desativar voz' : 'Ativar voz'}
            >
              Ares &mdash; {personality === 'entusiasta' ? 'Narrador' : personality}
              {voiceEnabled ? ' 🔊' : ' 🔇'}
            </button>
            {isSpeaking && (
              <span className="flex gap-0.5">
                <span className="w-1 h-3 bg-neon3 rounded-full animate-pulse-neon" />
                <span className="w-1 h-2 bg-neon3/70 rounded-full animate-pulse-neon" style={{ animationDelay: '0.2s' }} />
                <span className="w-1 h-1 bg-neon3/40 rounded-full animate-pulse-neon" style={{ animationDelay: '0.4s' }} />
              </span>
            )}
          </div>
          <p className="font-body text-base leading-relaxed text-text">
            &ldquo;{text}&rdquo;
          </p>
        </div>
      </div>
    </GlassCard>
  )
}
