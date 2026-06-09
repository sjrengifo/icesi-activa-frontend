import axios from 'axios'

// Getters inyectados desde `src/store/index.js` para evitar un ciclo de
// imports entre la capa de API y el store de Redux. Mientras el store
// no esté listo, devuelven null y la app simplemente envía la request
// sin Authorization (lo cual está bien para endpoints públicos como login).
let tokenGetter = () => null
let userGetter = () => null

export const setAuthTokenGetter = (fn) => { tokenGetter = fn }
export const setUserGetter = (fn) => { userGetter = fn }

export const getAuthToken = () => tokenGetter()
export const getCurrentUser = () => userGetter()

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = tokenGetter()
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

    // 401 — token expirado o inválido → logout forzado, PERO el endpoint de
    // login/registro propio devuelve 401 cuando las credenciales no cuadran:
    // ahí NO queremos redirigir (recargaríamos antes de mostrar el alert),
    // queremos que el componente reciba el error y lo pinte.
    const url = error.config?.url ?? ''
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register')

    if (error.response?.status === 401 && !isAuthEndpoint) {
      // Limpiar también el persist de Redux para no quedar con un token muerto.
      // Se hace por API web porque importar el store aquí crearía un ciclo.
      localStorage.removeItem('persist:auth')
      window.location.href = '/login'
    }

    // 403 — autenticado pero sin permiso: no redirigir, dejar que el componente lo maneje
    return Promise.reject(error)
  }
)

export default api
