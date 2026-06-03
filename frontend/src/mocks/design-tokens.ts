/**
 * Mock local dos Design Tokens — contrato exato confirmado pelo Leon.
 *
 * Quando o endpoint `GET /api/design-tokens/` estiver pronto, substituir
 * este arquivo pelo fetch real. O formato é idêntico.
 *
 * @see Leon — Model DesignToken (namespace, key, value, type, group)
 */

export interface DesignToken {
  namespace: string
  key: string
  value: string
  type: 'color' | 'spacing' | 'typography' | 'radius' | 'shadow' | 'opacity' | 'breakpoint' | 'duration'
  group: string
}

export interface DesignTokensResponse {
  tokens: DesignToken[]
}

/**
 * Tokens mockados — refletem as variáveis CSS atuais do :root em globals.css
 * + valores de spacing/radius/tipografia que estão no Tailwind config.
 */
export const MOCK_DESIGN_TOKENS: DesignTokensResponse = {
  tokens: [
    /* ─── Colors : Brand ─── */
    { namespace: 'color', key: 'primary-500', value: '#00ff95', type: 'color', group: 'brand' },
    { namespace: 'color', key: 'primary-400', value: '#33ffaa', type: 'color', group: 'brand' },
    { namespace: 'color', key: 'primary-600', value: '#00cc77', type: 'color', group: 'brand' },

    /* ─── Colors : Secondary ─── */
    { namespace: 'color', key: 'secondary-500', value: '#00d4ff', type: 'color', group: 'secondary' },
    { namespace: 'color', key: 'secondary-400', value: '#33ddff', type: 'color', group: 'secondary' },
    { namespace: 'color', key: 'secondary-600', value: '#00aacc', type: 'color', group: 'secondary' },

    /* ─── Colors : Accent ─── */
    { namespace: 'color', key: 'accent-purple', value: '#bf00ff', type: 'color', group: 'accent' },
    { namespace: 'color', key: 'accent-orange', value: '#ff6b35', type: 'color', group: 'accent' },
    { namespace: 'color', key: 'accent-gold', value: '#ffd700', type: 'color', group: 'accent' },

    /* ─── Colors : Semantic ─── */
    { namespace: 'color', key: 'danger', value: '#ff3860', type: 'color', group: 'semantic' },
    { namespace: 'color', key: 'success', value: '#00ff95', type: 'color', group: 'semantic' },
    { namespace: 'color', key: 'warning', value: '#ffd700', type: 'color', group: 'semantic' },

    /* ─── Colors : Surface ─── */
    { namespace: 'color', key: 'bg', value: '#0a0a0f', type: 'color', group: 'surface' },
    { namespace: 'color', key: 'surface', value: '#0f0f1a', type: 'color', group: 'surface' },
    { namespace: 'color', key: 'card', value: '#13131f', type: 'color', group: 'surface' },
    { namespace: 'color', key: 'border', value: '#1e1e35', type: 'color', group: 'surface' },

    /* ─── Colors : Text ─── */
    { namespace: 'color', key: 'text', value: '#e8e8f0', type: 'color', group: 'text' },
    { namespace: 'color', key: 'muted', value: '#5a5a7a', type: 'color', group: 'text' },

    /* ─── Spacing ─── */
    { namespace: 'spacing', key: 'xs', value: '4px', type: 'spacing', group: 'base' },
    { namespace: 'spacing', key: 'sm', value: '8px', type: 'spacing', group: 'base' },
    { namespace: 'spacing', key: 'md', value: '16px', type: 'spacing', group: 'base' },
    { namespace: 'spacing', key: 'lg', value: '24px', type: 'spacing', group: 'base' },
    { namespace: 'spacing', key: 'xl', value: '32px', type: 'spacing', group: 'base' },
    { namespace: 'spacing', key: '2xl', value: '48px', type: 'spacing', group: 'base' },
    { namespace: 'spacing', key: '3xl', value: '64px', type: 'spacing', group: 'base' },

    /* ─── Radius ─── */
    { namespace: 'radius', key: 'sm', value: '4px', type: 'radius', group: 'base' },
    { namespace: 'radius', key: 'md', value: '8px', type: 'radius', group: 'base' },
    { namespace: 'radius', key: 'lg', value: '12px', type: 'radius', group: 'base' },
    { namespace: 'radius', key: 'xl', value: '16px', type: 'radius', group: 'base' },
    { namespace: 'radius', key: 'full', value: '9999px', type: 'radius', group: 'base' },

    /* ─── Typography ─── */
    { namespace: 'typography', key: 'font-title', value: "'Orbitron', sans-serif", type: 'typography', group: 'font-family' },
    { namespace: 'typography', key: 'font-body', value: "'Rajdhani', sans-serif", type: 'typography', group: 'font-family' },
    { namespace: 'typography', key: 'font-mono', value: "'JetBrains Mono', monospace", type: 'typography', group: 'font-family' },
    { namespace: 'typography', key: 'text-xs', value: '0.75rem', type: 'typography', group: 'font-size' },
    { namespace: 'typography', key: 'text-sm', value: '0.875rem', type: 'typography', group: 'font-size' },
    { namespace: 'typography', key: 'text-base', value: '1rem', type: 'typography', group: 'font-size' },
    { namespace: 'typography', key: 'text-lg', value: '1.125rem', type: 'typography', group: 'font-size' },
    { namespace: 'typography', key: 'text-xl', value: '1.25rem', type: 'typography', group: 'font-size' },
    { namespace: 'typography', key: 'text-2xl', value: '1.5rem', type: 'typography', group: 'font-size' },
    { namespace: 'typography', key: 'text-3xl', value: '1.875rem', type: 'typography', group: 'font-size' },

    /* ─── Shadow ─── */
    { namespace: 'shadow', key: 'neon', value: '0 0 10px rgba(0,255,149,0.3), 0 0 20px rgba(0,255,149,0.1)', type: 'shadow', group: 'glow' },
    { namespace: 'shadow', key: 'neon2', value: '0 0 10px rgba(0,212,255,0.3), 0 0 20px rgba(0,212,255,0.1)', type: 'shadow', group: 'glow' },
    { namespace: 'shadow', key: 'neon3', value: '0 0 10px rgba(191,0,255,0.3), 0 0 20px rgba(191,0,255,0.1)', type: 'shadow', group: 'glow' },
    { namespace: 'shadow', key: 'neon4', value: '0 0 10px rgba(255,107,53,0.3), 0 0 20px rgba(255,107,53,0.1)', type: 'shadow', group: 'glow' },
    { namespace: 'shadow', key: 'danger', value: '0 0 20px rgba(255,56,96,0.1)', type: 'shadow', group: 'glow' },

    /* ─── Opacity ─── */
    { namespace: 'opacity', key: 'glass-bg', value: '0.7', type: 'opacity', group: 'glass' },
    { namespace: 'opacity', key: 'glass-border', value: '0.6', type: 'opacity', group: 'glass' },
    { namespace: 'opacity', key: 'disabled', value: '0.5', type: 'opacity', group: 'state' },

    /* ─── Duration ─── */
    { namespace: 'duration', key: 'fast', value: '150ms', type: 'duration', group: 'transition' },
    { namespace: 'duration', key: 'base', value: '200ms', type: 'duration', group: 'transition' },
    { namespace: 'duration', key: 'slow', value: '300ms', type: 'duration', group: 'transition' },
    { namespace: 'duration', key: 'toast', value: '6000ms', type: 'duration', group: 'transition' },
  ],
}
