/**
 * ApiErrorHandler — normaliza erros do Axios para o contrato ApiError.
 *
 * Estratégia de parse:
 *  1. Se a resposta já segue o contrato { error: { code, message, ... } }, usa direto.
 *  2. Se não, infere o ErrorCode pelo HTTP status code.
 *  3. Fallback: INTERNAL_ERROR com mensagem genérica.
 *
 * Também expõe o request_id do header X-Request-ID.
 */

import type { AxiosError } from 'axios'
import type { ApiError, ApiErrorResponse, FieldError } from '../types/api-error'
import {
  ErrorCode,
  HTTP_STATUS_TO_ERROR_CODE,
  DEFAULT_ERROR_MESSAGES,
} from '../types/api-error'

/* ─── Guard: verifica se o corpo segue o contrato ApiErrorResponse ─── */
function isApiErrorResponse(body: unknown): body is ApiErrorResponse {
  return (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof (body as Record<string, unknown>).error === 'object' &&
    (body as Record<string, unknown>).error !== null &&
    'code' in ((body as ApiErrorResponse).error ?? {}) &&
    'message' in ((body as ApiErrorResponse).error ?? {})
  )
}

/* ─── Extrai request_id do header X-Request-ID ─── */
function extractRequestId(error: AxiosError): string {
  const header = error.response?.headers?.['x-request-id']
  if (typeof header === 'string') return header
  // Alternativa: header normalizado pelo Axios
  const normalized = error.response?.headers?.['X-Request-ID']
  if (typeof normalized === 'string') return normalized
  return ''
}

/**
 * Converte um AxiosError (ou Error genérico) em ApiError normalizado.
 *
 * @example
 * ```ts
 * try {
 *   await api.get('/players')
 * } catch (err) {
 *   const apiError = parseApiError(err)
 *   showToast(apiError.message)
 * }
 * ```
 */
export function parseApiError(error: unknown): ApiError {
  // Erro de rede / sem resposta (offline, CORS, timeout)
  if (error instanceof Error && !('response' in (error as AxiosError))) {
    return {
      code: ErrorCode.SERVICE_UNAVAILABLE,
      message: 'Falha de conexão. Verifique sua internet.',
      statusCode: 0,
      details: null,
      requestId: '',
    }
  }

  const axiosError = error as AxiosError

  // Timeout
  if (axiosError.code === 'ECONNABORTED') {
    return {
      code: ErrorCode.SERVICE_UNAVAILABLE,
      message: 'O servidor não respondeu a tempo. Tente novamente.',
      statusCode: 0,
      details: null,
      requestId: '',
    }
  }

  const status = axiosError.response?.status ?? 500
  const responseData = axiosError.response?.data
  const requestId =
    extractRequestId(axiosError) ||
    (isApiErrorResponse(responseData) ? responseData.error.request_id : '')

  // Caminho feliz: backend já retorna o contrato
  if (isApiErrorResponse(responseData)) {
    const code = responseData.error.code as ErrorCode
    return {
      code,
      message: responseData.error.message || DEFAULT_ERROR_MESSAGES[code],
      statusCode: status,
      details: responseData.error.details ?? null,
      requestId,
    }
  }

  // Fallback: infere code pelo status HTTP
  const code =
    HTTP_STATUS_TO_ERROR_CODE[status] ?? ErrorCode.INTERNAL_ERROR
  const message = DEFAULT_ERROR_MESSAGES[code]

  // Tenta extrair detalhes de validação de responses Django REST comuns
  let details: FieldError[] | null = null
  if (status === 422 || status === 400) {
    const data = responseData as Record<string, unknown> | undefined
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      // Django REST: { field: [message, ...] }
      const entries = Object.entries(data).filter(
        ([key]) => key !== 'error' && key !== 'detail' && key !== 'non_field_errors',
      )
      if (entries.length > 0) {
        details = entries.map(([field, value]) => ({
          field,
          reason: Array.isArray(value) ? String(value[0]) : String(value),
          constraint: null,
        }))
      }
    }
  }

  return {
    code,
    message,
    statusCode: status,
    details,
    requestId,
  }
}

/**
 * Atalho: extrai só a mensagem amigável (pra usar em toast simples).
 */
export function getErrorMessage(error: unknown): string {
  return parseApiError(error).message
}

/**
 * Atalho: extrai o request_id pra log/Sentry.
 */
export function getRequestId(error: unknown): string {
  return parseApiError(error).requestId
}
