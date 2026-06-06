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
const safeLocalStorage = typeof window !== 'undefined' && window.localStorage
  ? window.localStorage
  : null

const storage = {
  getItem: (key) => Promise.resolve(safeLocalStorage ? safeLocalStorage.getItem(key) : null),
  setItem: (key, value) => Promise.resolve(safeLocalStorage ? safeLocalStorage.setItem(key, value) : undefined),
  removeItem: (key) => Promise.resolve(safeLocalStorage ? safeLocalStorage.removeItem(key) : undefined),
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

// Late-binding para que axios y reports lean siempre el token/user actual
// SIN crear un ciclo de imports a nivel de módulo.
setAuthTokenGetter(() => store.getState().auth.token)
setUserGetter(() => store.getState().auth.user)

// Migración one-shot: si quedaron claves viejas en localStorage (sesiones
// previas a este refactor), las pasamos al store y borramos los rastros.
const legacyToken = localStorage.getItem('token')
const legacyUserRaw = localStorage.getItem('user')
if (legacyToken && !store.getState().auth.token) {
  let legacyUser
  try { legacyUser = legacyUserRaw ? JSON.parse(legacyUserRaw) : null }
  catch { legacyUser = null }
  store.dispatch(hydrateFromLegacy({ token: legacyToken, user: legacyUser }))
}
localStorage.removeItem('token')
localStorage.removeItem('user')
