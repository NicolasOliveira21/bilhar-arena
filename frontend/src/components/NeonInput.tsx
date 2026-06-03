import { InputHTMLAttributes, forwardRef } from 'react'

interface NeonInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

const NeonInput = forwardRef<HTMLInputElement, NeonInputProps>(
  ({ label, error, icon, className = '', ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full bg-surface border border-border rounded-lg
              text-text font-body placeholder:text-muted/50
              transition-all duration-200
              focus:border-neon focus:shadow-[0_0_8px_rgba(0,255,149,0.2)] focus:ring-0
              ${icon ? 'pl-10' : 'pl-4'}
              pr-4 py-2.5 text-sm
              ${error ? 'border-danger focus:border-danger focus:shadow-[0_0_8px_rgba(255,56,96,0.2)]' : ''}
              ${className}
            `}
            {...props}
          />
          {error && (
            <p className="text-xs text-danger mt-1 font-body">{error}</p>
          )}
        </div>
      </div>
    )
  },
)

NeonInput.displayName = 'NeonInput'
export default NeonInput
