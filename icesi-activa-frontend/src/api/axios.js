import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Timeout — el servidor no respondió en 15 s
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('El servidor no respondió. Verifica tu conexión e intenta nuevamente.'))
    }

    // 401 — token expirado o inválido → logout forzado
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    // 403 — autenticado pero sin permiso: no redirigir, dejar que el componente lo maneje
    return Promise.reject(error)
  }
)

export default api
