import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Flag to prevent infinite refresh loop
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value: unknown) => void
  reject: (reason: unknown) => void
}> = []

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor — handle 401 with token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Don't try to refresh if the failing request is itself the refresh endpoint
      if (originalRequest.url === '/auth/refresh') {
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }

      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        // No refresh token available, force logout
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          window.location.href = '/login'
        }
        isRefreshing = false
        return Promise.reject(error)
      }

      try {
        const response = await axios.post('/api/auth/refresh', { refreshToken })
        const { token: newToken, refreshToken: newRefreshToken } = response.data

        localStorage.setItem('token', newToken)
        localStorage.setItem('refreshToken', newRefreshToken)

        processQueue(null, newToken)

        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default api

/* ─── Auth ─── */
export const authAPI = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: { name: string; email: string; password: string; nickname?: string }) =>
    api.post('/auth/register', data),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
}

/* ─── Players ─── */
export const playersAPI = {
  list: () => api.get('/players'),
  getById: (id: number | string) => api.get(`/players/${id}`),
  update: (id: number | string, data: { nickname?: string; city?: string | null; state?: string | null }) =>
    api.put(`/players/${id}`, data),
  delete: (id: string) => api.delete(`/players/${id}`),
  getStats: (id: number | string) => api.get(`/players/${id}/stats`),
  getAchievements: (id: number | string) => api.get(`/players/${id}/achievements`),
  quickAdd: (data: { nickname: string; city?: string }) =>
    api.post('/players/quick-add', data),
}

/* ─── Matches ─── */
export const matchesAPI = {
  list: (params?: Record<string, string>) => api.get('/matches', { params }),
  getById: (id: number | string) => api.get(`/matches/${id}`),
  getByPlayer: (playerId: string) => api.get(`/matches/player/${playerId}`),
  create: (data: {
    player1Id: string
    player2Id: string
    rulesetId?: string
    mode?: string
    player1Score?: number
    player2Score?: number
  }) => api.post('/matches', data),
  finish: (id: string, data: { winnerId: string; scores: string }) =>
    api.put(`/matches/${id}/finish`, data),
  addEvent: (id: string, data: {
    eventType: string
    playerId?: string
    ballNumber?: number
    penaltyType?: string
    penaltyValue?: number
    description?: string
  }) => api.post(`/matches/${id}/events`, data),
}

/* ─── Rankings ─── */
export const rankingsAPI = {
  get: (type: string = 'GERAL') => api.get(`/rankings?type=${type}`),
}

/* ─── Rulesets ─── */
export const rulesetsAPI = {
  list: () => api.get('/rulesets'),
  create: (data: Record<string, unknown>) => api.post('/rulesets', data),
}

/* ─── Tournaments ─── */
export const tournamentsAPI = {
  list: () => api.get('/tournaments'),
  create: (data: Record<string, unknown>) => api.post('/tournaments', data),
  getById: (id: number | string) => api.get(`/tournaments/${id}`),
  update: (id: number | string, data: {
    name?: string
    description?: string | null
    maxPlayers?: number | null
    minPlayers?: number | null
    startDate?: string | null
    endDate?: string | null
    status?: string
  }) => api.put(`/tournaments/${id}`, data),
  delete: (id: number | string) => api.delete(`/tournaments/${id}`),
  getPlayers: (id: string) => api.get(`/tournaments/${id}/players`),
  registerPlayer: (tournamentId: string, playerId: string) =>
    api.post(`/tournaments/${tournamentId}/register/${playerId}`),
  registerDirect: (tournamentId: string, data: { nickname: string; city?: string }) =>
    api.post(`/tournaments/${tournamentId}/register-direct`, data),
  generateBracket: (tournamentId: string, drawMode?: string) =>
    api.post(`/tournaments/${tournamentId}/bracket/generate`, { drawMode: drawMode || 'random' }),
  getBracket: (tournamentId: string) =>
    api.get(`/tournaments/${tournamentId}/bracket`),
  advanceMatch: (tournamentId: string, matchId: string, data: { winnerId?: string; winnerNickname?: string; scoreA?: string; scoreB?: string }) =>
    api.post(`/tournaments/${tournamentId}/matches/${matchId}/advance`, data),
  changeStatus: (id: string, status: string) =>
    api.put(`/tournaments/${id}/status`, { status }),
}

/* ─── Design Tokens ─── */
export const designTokensAPI = {
  list: () => api.get('/design-tokens'),
}

/* ─── Ares ─── */
export const aresAPI = {
  narrate: (matchId: number | string) => api.get(`/ares/narrate/${matchId}`),
  narrateTournament: (tournamentId: string) => api.get(`/ares/tournament/${tournamentId}`),
  narrateTournamentMatch: (tournamentId: string, matchId: string, event: string) =>
    api.get(`/ares/tournament/${tournamentId}/match/${matchId}`, { params: { event } }),
}

/* ─── Public / TV ─── */
export const publicAPI = {
  getActiveTournament: () => api.get('/public/tournaments/active'),
  getTVData: (tournamentId: string) => api.get(`/public/tv/${tournamentId}`),
  getPublicTournament: (id: string) => api.get(`/public/tournament/${id}`),
  getPublicBracket: (id: string) => api.get(`/public/tournament/${id}/bracket`),
}

/* ─── Sponsors ─── */
export const sponsorsAPI = {
  list: () => api.get('/sponsors'),
  getById: (id: string) => api.get(`/sponsors/${id}`),
  create: (data: { name: string; logo?: string; website?: string; displayOrder?: number; enabled?: boolean }) =>
    api.post('/sponsors', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/sponsors/${id}`, data),
  delete: (id: string) => api.delete(`/sponsors/${id}`),
  getEnabled: () => api.get('/sponsors/enabled'),
}
