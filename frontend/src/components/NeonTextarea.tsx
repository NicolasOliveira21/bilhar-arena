import { TextareaHTMLAttributes, forwardRef } from 'react'

interface NeonTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

/**
 * NeonTextarea — textarea com o mesmo contrato visual do NeonInput.
 *
 * Suporta label, erro, e todos os atributos nativos de <textarea>.
 * Estilo consistente com o design system: bg-surface, borda arredondada,
 * foco com glow neon, erro com glow danger.
 *
 * @example
 * ```tsx
 * <NeonTextarea
 *   label="Descrição"
 *   placeholder="Descreva o torneio..."
 *   rows={4}
 *   error={errors.description}
 * />
 * ```
 */
const NeonTextarea = forwardRef<HTMLTextAreaElement, NeonTextareaProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`
            w-full bg-surface border border-border rounded-lg
            text-text font-body placeholder:text-muted/50
            transition-all duration-200
            resize-y min-h-[100px]
            focus:border-neon focus:shadow-[0_0_8px_rgba(0,255,149,0.2)] focus:ring-0
            px-4 py-2.5 text-sm
            ${error ? 'border-danger focus:border-danger focus:shadow-[0_0_8px_rgba(255,56,96,0.2)]' : ''}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="text-xs text-danger mt-1 font-body">{error}</p>
        )}
      </div>
    )
  },
)

NeonTextarea.displayName = 'NeonTextarea'
export default NeonTextarea
