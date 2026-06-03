/**
 * Tipagem completa do contrato de error response da API.
 * Espelha o enum ErrorCode (Python/StrEnum) definido pelo Leon.
 *
 * @see common/errors.py no backend
 */

/* ─── Enum de códigos de erro ─── */
export enum ErrorCode {
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT_ERROR = 'RATE_LIMIT_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
}

/* ─── Mapeamento HTTP → ErrorCode ─── */
export const HTTP_STATUS_TO_ERROR_CODE: Record<number, ErrorCode> = {
  401: ErrorCode.AUTHENTICATION_ERROR,
  403: ErrorCode.AUTHORIZATION_ERROR,
  404: ErrorCode.NOT_FOUND,
  422: ErrorCode.VALIDATION_ERROR,
  429: ErrorCode.RATE_LIMIT_ERROR,
  500: ErrorCode.INTERNAL_ERROR,
  503: ErrorCode.SERVICE_UNAVAILABLE,
}

/* ─── Mensagens padrão (fallback quando backend não retorna message) ─── */
export const DEFAULT_ERROR_MESSAGES: Record<ErrorCode, string> = {
  [ErrorCode.AUTHENTICATION_ERROR]: 'Sessão expirada. Faça login novamente.',
  [ErrorCode.AUTHORIZATION_ERROR]: 'Você não tem permissão para esta ação.',
  [ErrorCode.VALIDATION_ERROR]: 'Dados inválidos. Verifique os campos destacados.',
  [ErrorCode.NOT_FOUND]: 'Recurso não encontrado.',
  [ErrorCode.RATE_LIMIT_ERROR]: 'Muitas requisições. Aguarde um momento.',
  [ErrorCode.INTERNAL_ERROR]: 'Erro interno. Nossa equipe já foi notificada.',
  [ErrorCode.SERVICE_UNAVAILABLE]: 'Serviço temporariamente indisponível.',
}

/* ─── Erro por campo (validation details) ─── */
export interface FieldError {
  field: string
  reason: string
  constraint: string | null
}

/* ─── Corpo completo do erro ─── */
export interface ApiErrorBody {
  code: ErrorCode
  message: string
  details: FieldError[] | null
  request_id: string
}

/* ─── Envelope da resposta de erro ─── */
export interface ApiErrorResponse {
  error: ApiErrorBody
}

/* ─── Erro normalizado para consumo no frontend ─── */
export interface ApiError {
  code: ErrorCode
  message: string
  statusCode: number
  details: FieldError[] | null
  requestId: string
}
