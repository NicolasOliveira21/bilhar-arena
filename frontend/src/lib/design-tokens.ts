/**
 * useDesignTokens — hook para consumo de design tokens.
 *
 * Busca de `GET /api/design-tokens/` (endpoint provido pelo Leon).
 * Cache em memória no módulo — fetch acontece uma única vez por sessão.
 * Fallback: mock local como valor inicial, substituído silenciosamente
 * quando o fetch retorna.
 */

import { useState, useEffect, useMemo } from 'react'
import { designTokensAPI } from '../services/api'
import {
  MOCK_DESIGN_TOKENS,
  type DesignToken,
  type DesignTokensResponse,
} from '../mocks/design-tokens'

// ─── Cache em módulo ────────────────────────────────────────────
let cachedTokens: DesignToken[] | null = null
let fetchPromise: Promise<DesignToken[]> | null = null

async function fetchTokens(): Promise<DesignToken[]> {
  const res = await designTokensAPI.list()
  const data: DesignTokensResponse = res.data
  return data.tokens
}

function loadTokens(): DesignToken[] {
  // Retorna cache se já carregou
  if (cachedTokens) return cachedTokens

  // Inicia fetch se ainda não começou (dedup)
  if (!fetchPromise) {
    fetchPromise = fetchTokens()
    fetchPromise
      .then((tokens) => {
        cachedTokens = tokens
      })
      .catch(() => {
        // Silently keep mock — o componente continua funcionando
        console.warn(
          '[useDesignTokens] Falha ao buscar tokens da API — usando mock local.',
        )
      })
  }

  // Retorna mock como fallback imediato (idêntico ao backend)
  return MOCK_DESIGN_TOKENS.tokens
}

// ─── Tipos ──────────────────────────────────────────────────────
type TokenNamespace = DesignToken['namespace']
type TokenType = DesignToken['type']

export interface UseDesignTokensReturn {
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

// ─── Helpers puros (não dependem de estado) ─────────────────────

function buildHelpers(tokens: DesignToken[]): Omit<UseDesignTokensReturn, 'tokens'> {
  const tokenMap = new Map<string, DesignToken>()
  for (const token of tokens) {
    tokenMap.set(`${token.namespace}:${token.key}`, token)
  }

  return {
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
}

// ─── Hook ───────────────────────────────────────────────────────

/**
 * Hook para acessar design tokens em qualquer componente.
 *
 * Retorna tokens imediatamente (do cache ou mock), depois atualiza
 * silenciosamente quando o fetch da API completa.
 *
 * @example
 * ```tsx
 * const { getValue, getByGroup } = useDesignTokens()
 * const primary = getValue('color', 'primary-500') // '#00ff95'
 * const surfaceTokens = getByGroup('surface')
 * ```
 */
export function useDesignTokens(): UseDesignTokensReturn {
  const [tokens, setTokens] = useState<DesignToken[]>(() => loadTokens())

  useEffect(() => {
    // Se o cache já foi populado antes da montagem, só sincroniza
    if (cachedTokens && tokens !== cachedTokens) {
      setTokens(cachedTokens)
      return
    }

    // Se ainda não tem cache, espera a promise (ou já está em andamento)
    if (!cachedTokens && fetchPromise) {
      let cancelled = false
      fetchPromise.then((freshTokens) => {
        if (!cancelled) setTokens(freshTokens)
      })
      return () => {
        cancelled = true
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return useMemo(() => {
    return {
      tokens,
      ...buildHelpers(tokens),
    }
  }, [tokens])
}
