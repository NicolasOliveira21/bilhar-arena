import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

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

// Response interceptor — handle 401 / token expiry
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      // Redirect to login unless already there
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login'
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
}

/* ─── Ares ─── */
export const aresAPI = {
  narrate: (matchId: number | string) => api.get(`/ares/narrate/${matchId}`),
  narrateTournament: (tournamentId: string) => api.get(`/ares/tournament/${tournamentId}`),
}
