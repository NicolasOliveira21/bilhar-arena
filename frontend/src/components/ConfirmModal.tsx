import { useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import NeonButton from './NeonButton'

interface ConfirmModalProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'neon' | 'neon2' | 'neon3' | 'neon4' | 'gold'
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

/**
 * Modal de confirmação — substitui window.confirm().
 *
 * Acessível: role="alertdialog", foco automático no cancelar, ESC fecha.
 *
 * @example
 * ```tsx
 * <ConfirmModal
 *   open={showDelete}
 *   title="Excluir Torneio"
 *   message="Tem certeza? Esta ação não pode ser desfeita."
 *   variant="danger"
 *   confirmLabel="Excluir"
 *   onConfirm={handleDelete}
 *   onCancel={() => setShowDelete(false)}
 * />
 * ```
 */
export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'neon',
  onConfirm,
  onCancel,
  loading = false,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  // Prende scroll do body quando modal abre
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      // Foco no botão cancelar ao abrir (busca o button dentro da div wrapper)
      setTimeout(() => {
        const btn = cancelRef.current?.querySelector('button')
        btn?.focus()
      }, 100)
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Fecha com ESC
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onCancel()
      }
    },
    [onCancel, loading],
  )

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, handleKeyDown])

  // Fecha ao clicar fora (overlay)
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current && !loading) {
      onCancel()
    }
  }

  if (!open) return null

  // Mapeamento de cores por variante
  const borderColorMap: Record<string, string> = {
    danger: 'border-danger/40',
    neon: 'border-neon/40',
    neon2: 'border-neon2/40',
    neon3: 'border-neon3/40',
    neon4: 'border-neon4/40',
    gold: 'border-gold/40',
  }

  const iconColorMap: Record<string, string> = {
    danger: 'text-danger',
    neon: 'text-neon',
    neon2: 'text-neon2',
    neon3: 'text-neon3',
    neon4: 'text-neon4',
    gold: 'text-gold',
  }

  const borderColor = borderColorMap[variant] || borderColorMap.neon
  const iconColor = iconColorMap[variant] || iconColorMap.neon

  const modal = (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm animate-slide-up"
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-message"
        className={`
          glass rounded-xl p-6 max-w-md w-full
          border ${borderColor}
          shadow-[0_0_30px_rgba(0,0,0,0.5)]
          animate-slide-up
        `}
      >
        {/* Ícone */}
        <div className={`flex justify-center mb-4 ${iconColor}`}>
          {variant === 'danger' ? (
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          ) : (
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          )}
        </div>

        {/* Conteúdo */}
        <h2
          id="confirm-modal-title"
          className="font-title text-lg text-text text-center tracking-wider mb-2"
        >
          {title}
        </h2>
        <p
          id="confirm-modal-message"
          className="text-sm text-muted font-body text-center mb-6 leading-relaxed"
        >
          {message}
        </p>

        {/* Ações */}
        <div className="flex gap-3 justify-center">
          <div ref={cancelRef}>
            <NeonButton
              variant={variant === 'danger' ? 'neon' : 'neon'}
              size="md"
              onClick={onCancel}
              disabled={loading}
            >
              {cancelLabel}
            </NeonButton>
          </div>
          <NeonButton
            variant={variant}
            size="md"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </NeonButton>
        </div>
      </div>
    </div>
  )

  return createPortal(modal, document.body)
}
