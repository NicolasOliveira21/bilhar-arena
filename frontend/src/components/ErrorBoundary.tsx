import { Component, type ErrorInfo, type ReactNode } from 'react'
import NeonButton from './NeonButton'
import { parseApiError } from '../lib/api-error-handler'
import { ErrorCode } from '../types/api-error'
import type { ApiError } from '../types/api-error'

/* ─── Props ─── */
interface ErrorBoundaryProps {
  children: ReactNode
  /** Fallback customizado — recebe o ApiError parseado */
  fallback?: (error: ApiError, reset: () => void) => ReactNode
  /** Callback para log externo (Sentry, etc.) */
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

/* ─── State ─── */
interface ErrorBoundaryState {
  error: Error | null
  apiError: ApiError | null
}

/**
 * ErrorBoundary — captura erros de renderização não tratados.
 *
 * - Exibe fallback visual com identidade cyberpunk/neon
 * - Suporta fallback customizado via prop
 * - Botão "Tentar novamente" com reset do estado
 * - Role="alert" para acessibilidade
 */
export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { error: null, apiError: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      error,
      apiError: parseApiError(error),
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log local (substituir por Sentry.captureException quando integrado)
    console.error('[ErrorBoundary]', error, errorInfo)
    this.props.onError?.(error, errorInfo)
  }

  handleReset = (): void => {
    this.setState({ error: null, apiError: null })
  }

  /* ─── Fallback padrão ─── */
  renderDefaultFallback(apiError: ApiError): ReactNode {
    const isAuth =
      apiError.code === ErrorCode.AUTHENTICATION_ERROR ||
      apiError.code === ErrorCode.AUTHORIZATION_ERROR

    return (
      <div
        role="alert"
        aria-live="assertive"
        className="min-h-[60vh] flex items-center justify-center p-6"
      >
        <div className="glass rounded-xl p-8 max-w-lg w-full text-center border border-danger/30 shadow-[0_0_30px_rgba(255,56,96,0.1)] animate-flicker">
          {/* Ícone */}
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-danger/10 border border-danger/20 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-danger"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
              />
            </svg>
          </div>

          {/* Código */}
          <p className="font-mono text-xs text-danger/60 tracking-widest uppercase mb-2">
            {apiError.code}
          </p>

          {/* Mensagem */}
          <h2 className="font-title text-lg text-text mb-2">
            {isAuth ? 'Acesso Restrito' : 'Algo deu errado'}
          </h2>
          <p className="font-body text-sm text-muted mb-6 leading-relaxed">
            {apiError.message}
          </p>

          {/* Request ID (debug) */}
          {apiError.requestId && (
            <p className="font-mono text-[10px] text-muted/50 mb-4">
              Request ID:{' '}
              <span className="text-neon/60">{apiError.requestId}</span>
            </p>
          )}

          {/* Ações */}
          <div className="flex items-center justify-center gap-3">
            {isAuth ? (
              <a href="/login">
                <NeonButton variant="neon">Fazer Login</NeonButton>
              </a>
            ) : (
              <NeonButton variant="neon" onClick={this.handleReset}>
                Tentar Novamente
              </NeonButton>
            )}
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg text-sm font-body text-muted hover:text-text hover:bg-white/5 transition-colors"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      </div>
    )
  }

  render(): ReactNode {
    if (!this.state.error || !this.state.apiError) {
      return this.props.children
    }

    if (this.props.fallback) {
      return this.props.fallback(this.state.apiError, this.handleReset)
    }

    return this.renderDefaultFallback(this.state.apiError)
  }
}
