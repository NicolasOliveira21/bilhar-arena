/**
 * useDesignTokens — hook para consumo de design tokens.
 *
 * Atualmente retorna o mock local. Quando o endpoint `GET /api/design-tokens/`
 * estiver pronto (Leon), trocar a implementação interna — a interface pública
 * do hook não muda.
 *
 * Cache: o mock já é estático. O endpoint real virá com ETag + Redis 24h.
 */

import { useMemo } from 'react'
import {
  MOCK_DESIGN_TOKENS,
  type DesignToken,
  type DesignTokensResponse,
} from '../mocks/design-tokens'

type TokenNamespace = DesignToken['namespace']
type TokenType = DesignToken['type']

interface UseDesignTokensReturn {
  /** Todos os tokens */
  tokens: DesignToken[]
  /** Busca um token específico por namespace + key */
  getToken: (namespace: TokenNamespace, key: string) => DesignToken | undefined
  /** Filtra tokens por namespace */
  getByNamespace: (namespace: TokenNamespace) => DesignToken[]
  /** Filtra tokens por tipo */
  getByType: (type: TokenType) => DesignToken[]
  /** Filtra tokens por grupo */
  getByGroup: (group: string) => DesignToken[]
  /** Retorna valor CSS de um token (ex: '#00ff95') */
  getValue: (namespace: TokenNamespace, key: string) => string | undefined
  /** Retorna tokens como CSS custom properties (pra injeção dinâmica) */
  toCSSVariables: () => Record<string, string>
}

/**
 * Hook para acessar design tokens em qualquer componente.
 *
 * @example
 * ```tsx
 * const { getValue, getByGroup } = useDesignTokens()
 * const primary = getValue('color', 'primary-500') // '#00ff95'
 * const surfaceTokens = getByGroup('surface')
 * ```
 */
export function useDesignTokens(): UseDesignTokensReturn {
  return useMemo(() => {
    const data: DesignTokensResponse = MOCK_DESIGN_TOKENS
    const { tokens } = data

    const tokenMap = new Map<string, DesignToken>()
    for (const token of tokens) {
      tokenMap.set(`${token.namespace}:${token.key}`, token)
    }

    return {
      tokens,

      getToken(namespace, key) {
        return tokenMap.get(`${namespace}:${key}`)
      },

      getByNamespace(namespace) {
        return tokens.filter((t) => t.namespace === namespace)
      },

      getByType(type) {
        return tokens.filter((t) => t.type === type)
      },

      getByGroup(group) {
        return tokens.filter((t) => t.group === group)
      },

      getValue(namespace, key) {
        return tokenMap.get(`${namespace}:${key}`)?.value
      },

      toCSSVariables() {
        const vars: Record<string, string> = {}
        for (const token of tokens) {
          vars[`--${token.namespace}-${token.key}`] = token.value
        }
        return vars
      },
    }
  }, [])
}
