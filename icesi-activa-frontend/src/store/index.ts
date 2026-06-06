import { configureStore } from '@reduxjs/toolkit'
import {
  persistStore, persistReducer,
  FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER,
} from 'redux-persist'
import authReducer, { hydrateFromLegacy } from './slices/authSlice'
import notificationsReducer from './slices/notificationsSlice'
import { setAuthTokenGetter, setUserGetter } from '../api/axios'

/**
 * Storage backend manual basado en `localStorage`. Reemplaza el import
 * `redux-persist/lib/storage` que en combinación con Vite 8 sufre un
 * problema de interop ESM/CJS (la `default` queda envuelta y `storage`
 * termina sin `getItem`/`setItem`/`removeItem`).
 *
 * Esta implementación es asíncrona (devuelve Promesas) tal como exige la
 * interfaz que redux-persist espera, y degrada con seguridad si por algún
 * motivo `localStorage` no estuviera disponible (SSR, modo privado bloqueado).
 */
interface WebStorage {
  getItem: (key: string) => Promise<string | null>
  setItem: (key: string, value: string) => Promise<void>
  removeItem: (key: string) => Promise<void>
}

const safeLocalStorage = typeof window !== 'undefined' && window.localStorage
  ? window.localStorage
  : null

const storage: WebStorage = {
  getItem: (key) => Promise.resolve(safeLocalStorage ? safeLocalStorage.getItem(key) : null),
  setItem: (key, value) => {
    if (safeLocalStorage) safeLocalStorage.setItem(key, value)
    return Promise.resolve()
  },
  removeItem: (key) => {
    if (safeLocalStorage) safeLocalStorage.removeItem(key)
    return Promise.resolve()
  },
}

// Solo se persiste `auth` (token + user). Los deltas/toasts de notificaciones
// son efímeros por diseño y se reinician en cada reload.
const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['user', 'token'],
}

export const store = configureStore({
  reducer: {
    auth: persistReducer(authPersistConfig, authReducer),
    notifications: notificationsReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    serializableCheck: {
      ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
    },
  }),
})

export const persistor = persistStore(store)

// AppDispatch se infiere del store real (evita duplicar las firmas de los
// middlewares). RootState vive en `./types` para romper el ciclo de imports
// con los slices.
export type AppDispatch = typeof store.dispatch
export type { RootState } from './types'

// Late-binding para que axios y reports lean siempre el token/user actual
// SIN crear un ciclo de imports a nivel de módulo. El getState dentro de
// `store.ts` infiere el slot `auth` con el wrapper de persistReducer, así
// que tipamos explícitamente vía `as RootState` para hablar el shape limpio.
import type { RootState } from './types'
const typedState = () => store.getState() as unknown as RootState

setAuthTokenGetter(() => typedState().auth.token)
setUserGetter(() => typedState().auth.user)

// Migración one-shot: si quedaron claves viejas en localStorage (sesiones
// previas a este refactor), las pasamos al store y borramos los rastros.
const legacyToken = localStorage.getItem('token')
const legacyUserRaw = localStorage.getItem('user')
if (legacyToken && !typedState().auth.token) {
  let legacyUser
  try { legacyUser = legacyUserRaw ? JSON.parse(legacyUserRaw) : null }
  catch { legacyUser = null }
  store.dispatch(hydrateFromLegacy({ token: legacyToken, user: legacyUser }))
}
localStorage.removeItem('token')
localStorage.removeItem('user')
