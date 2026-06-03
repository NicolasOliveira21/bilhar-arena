import { useState, useCallback, useEffect, createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { parseApiError } from '../lib/api-error-handler'
import { ErrorCode } from '../types/api-error'

/* ─── Tipos ─── */
interface Toast {
  id: number
  message: string
  code: ErrorCode
  requestId: string
  /** timestamp de criação pra controlar autoDismiss */
  createdAt: number
}

interface ToastContextValue {
  /** Exibe um toast de erro a partir de qualquer error (AxiosError, Error, etc.) */
  showError: (error: unknown) => void
  /** Exibe toast com mensagem customizada */
  showToast: (message: string, code?: ErrorCode) => void
}

/* ─── Constantes ─── */
const TOAST_DURATION_MS = 6000
const MAX_TOASTS = 3

/* ─── Contexto ─── */
const ToastContext = createContext<ToastContextValue | null>(null)

/**
 * Hook para usar o sistema de toast em qualquer componente.
 *
 * @example
 * ```tsx
 * const { showError } = useToast()
 *
 * try {
 *   await api.get('/players')
 * } catch (err) {
 *   showError(err)
 * }
 * ```
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast deve ser usado dentro de <ToastProvider>')
  }
  return ctx
}

/* ─── Provider ─── */
let toastIdCounter = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showError = useCallback((error: unknown) => {
    const apiError = parseApiError(error)
    setToasts((prev) => {
      const next = [
        ...prev,
        {
          id: ++toastIdCounter,
          message: apiError.message,
          code: apiError.code,
          requestId: apiError.requestId,
          createdAt: Date.now(),
        },
      ]
      // Limita a quantidade de toasts simultâneos
      if (next.length > MAX_TOASTS) {
        return next.slice(next.length - MAX_TOASTS)
      }
      return next
    })
  }, [])

  const showToast = useCallback(
    (message: string, code: ErrorCode = ErrorCode.INTERNAL_ERROR) => {
      showError({
        response: {
          status: 500,
          data: { error: { code, message, details: null, request_id: '' } },
        },
      })
    },
    [showError],
  )

  return (
    <ToastContext.Provider value={{ showError, showToast }}>
      {children}
      {/* Container de toasts */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  )
}

/* ─── Container de Toasts ─── */
function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: Toast[]
  onDismiss: (id: number) => void
}) {
  if (toasts.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Notificações de erro"
      className="fixed bottom-4 right-4 z-[9999] flex flex-col-reverse gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

/* ─── Item individual ─── */
function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast
  onDismiss: (id: number) => void
}) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const remaining = TOAST_DURATION_MS - (Date.now() - toast.createdAt)
    const delay = Math.max(remaining, 0)

    const timer = setTimeout(() => {
      setExiting(true)
      // Espera a animação de saída terminar
      setTimeout(() => onDismiss(toast.id), 300)
    }, delay)

    return () => clearTimeout(timer)
  }, [toast.id, toast.createdAt, onDismiss])

  const handleDismiss = () => {
    setExiting(true)
    setTimeout(() => onDismiss(toast.id), 300)
  }

  const isAuth =
    toast.code === ErrorCode.AUTHENTICATION_ERROR ||
    toast.code === ErrorCode.AUTHORIZATION_ERROR

  const borderColor = isAuth
    ? 'border-neon2/40'
    : 'border-danger/40'

  const iconColor = isAuth ? 'text-neon2' : 'text-danger'

  return (
    <div
      role="alert"
      className={`
        pointer-events-auto glass rounded-lg p-4 border ${borderColor}
        shadow-[0_0_20px_rgba(255,56,96,0.08)]
        animate-slide-up
        ${exiting ? 'opacity-0 translate-y-2 transition-all duration-300' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        {/* Ícone */}
        <div className={`flex-shrink-0 mt-0.5 ${iconColor}`}>
          {isAuth ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 8v4m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          )}
        </div>

        {/* Conteúdo */}
        <div className="flex-1 min-w-0">
          <p className="font-mono text-[10px] text-muted/60 tracking-widest uppercase mb-0.5">
            {toast.code}
          </p>
          <p className="font-body text-sm text-text leading-snug">
            {toast.message}
          </p>
          {toast.requestId && (
            <p className="font-mono text-[10px] text-muted/40 mt-1">
              {toast.requestId}
            </p>
          )}
        </div>

        {/* Fechar */}
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 p-1 rounded hover:bg-white/5 text-muted hover:text-text transition-colors"
          aria-label="Fechar notificação"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
