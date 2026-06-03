import { SelectHTMLAttributes, forwardRef } from 'react'

interface NeonSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

const NeonSelect = forwardRef<HTMLSelectElement, NeonSelectProps>(
  ({ label, error, className = '', children, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-body font-semibold text-muted uppercase tracking-wider">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={`
              w-full bg-surface border border-border rounded-lg
              text-text font-body
              transition-all duration-200
              focus:border-neon focus:shadow-[0_0_8px_rgba(0,255,149,0.2)] focus:ring-0
              px-4 py-2.5 text-sm
              appearance-none
              ${error ? 'border-danger focus:border-danger focus:shadow-[0_0_8px_rgba(255,56,96,0.2)]' : ''}
              ${className}
            `}
            {...props}
          >
            {children}
          </select>
          {/* Chevron customizado */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error && (
          <p className="text-xs text-danger mt-1 font-body">{error}</p>
        )}
      </div>
    )
  },
)

NeonSelect.displayName = 'NeonSelect'
export default NeonSelect
