import axios from 'axios'

// Base URL for API calls
   const API_BASE_URL =
     process.env.NODE_ENV === 'production'
       ? process.env.REACT_APP_BACKEND_URL  // This will use the environment variable
       : 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// User API functions
export function sessionHeaders() {
  const key = sessionStorage.getItem('sessionKey')
  return key ? { Authorization: 'Bearer ' + key } : {}
}

api.interceptors.request.use(config => {
  Object.assign(config.headers, sessionHeaders())
  return config
})

export const newRound = () => Array.from(window.crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('')

export const userAPI = {
  arcade: async () => (await api.get('/api/arcade')).data,
  privacyRounds: async () => (await api.get('/api/privacy')).data,
  finishPrivacy: async (answers, roundId) => (await api.post('/api/privacy', { answers, roundId })).data,
  signalCases: async () => (await api.get('/api/second-signal')).data,
  finishSignal: async (answers, roundId) => (await api.post('/api/second-signal', { answers, roundId })).data,
  recovery: async description => (await api.post('/api/recovery', { description })).data,
  session: async () => (await api.get('/api/session')).data,
  practiceCall: async (username, outcome, roundId, path) => {
    const token = localStorage.getItem('visitorToken_' + username)
    const response = await api.post('/api/practice-call', { username, token, outcome, roundId, path })
    return response.data
  },
  // Create new user
  createUser: async (username, forceLogin = false, returningToken = '') => {
    try {
      const response = await api.post('/api/user', { username, forceLogin, returningToken })
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Network error' }
    }
  },

  // Logout user
  logoutUser: async (username) => {
    try {
      const response = await api.post('/api/user/logout', { username })
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Network error' }
    }
  },

  // Get user by username
  getUser: async (username) => {
    try {
      const response = await api.get(`/api/user/${username}`)
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Network error' }
    }
  },

  // Update user score
  updateScore: async (username, answers, gameId, roundId) => {
    try {
      const response = await api.post('/api/score', { username, answers, gameId, roundId })
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Network error' }
    }
  },

  // Get leaderboard
  getLeaderboard: async (limit = 50) => {
    try {
      const response = await api.get(`/api/leaderboard?limit=${limit}`)
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Network error' }
    }
  },

  // Get platform stats
  getStats: async () => {
    try {
      const response = await api.get('/api/stats')
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Network error' }
    }
  },
}

export const gameAPI = {
  startGame: async (username, gameType) => {
    try {
      const response = await api.post('/api/game/start', { username, gameType })
      return response.data
    } catch (error) {
       throw error.response?.data || { message: 'Network error' }
    }
  },
  submitAnswer: async (sessionId, questionId, selectedOption, timeTaken) => {
    try {
       const response = await api.post('/api/game/submit', { sessionId, questionId, selectedOption, timeTaken })
       return response.data
    } catch (error) {
       throw error.response?.data || { message: 'Network error' }
    }
  },
  finishGame: async (sessionId, isQuit) => {
    try {
      const response = await api.post('/api/game/finish', { sessionId, isQuit })
      return response.data
    } catch (error) {
       throw error.response?.data || { message: 'Network error' }
    }
  }
}

export default api


