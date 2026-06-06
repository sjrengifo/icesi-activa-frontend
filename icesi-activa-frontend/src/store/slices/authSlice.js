import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as authApi from '../../api/auth'

const initialState = {
  user: null,
  token: null,
  status: 'idle',     // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  initialized: false, // false hasta que validamos el token al arrancar
}

export const loginThunk = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const data = await authApi.login(email, password)
      return data
    } catch (err) {
      const status = err?.response?.status
      const message = err?.response?.data?.message
        ?? (status === 401 ? 'Credenciales inválidas.' : 'No se pudo iniciar sesión.')
      return rejectWithValue({ status, message })
    }
  },
)

export const validateTokenThunk = createAsyncThunk(
  'auth/validateToken',
  async (_, { rejectWithValue }) => {
    try {
      const me = await authApi.getMe()
      return me
    } catch (err) {
      return rejectWithValue(err?.response?.status ?? 'unknown')
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null
      state.token = null
      state.status = 'idle'
      state.error = null
      state.initialized = true
    },
    setUser(state, action) {
      state.user = action.payload
    },
    hydrateFromLegacy(state, action) {
      // Migración one-shot desde la clave vieja `localStorage['token']`/`user`.
      if (action.payload?.token && !state.token) {
        state.token = action.payload.token
        state.user = action.payload.user ?? null
      }
    },
    markInitialized(state) {
      state.initialized = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.token = action.payload.token
        // El backend devuelve { token, id, email, name, roles } — guardamos el
        // objeto plano que ya usaba el AuthContext anterior.
        state.user = action.payload
        state.error = null
        state.initialized = true
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? { message: 'Error de autenticación.' }
      })
      .addCase(validateTokenThunk.fulfilled, (state, action) => {
        // /auth/me devuelve UserResponseDto (con roles). Mantenemos token.
        state.user = { ...state.user, ...action.payload }
        state.initialized = true
      })
      .addCase(validateTokenThunk.rejected, (state) => {
        // Token inválido o backend caído → limpiar sesión.
        state.user = null
        state.token = null
        state.status = 'idle'
        state.initialized = true
      })
  },
})

export const { logout, setUser, hydrateFromLegacy, markInitialized } = authSlice.actions

// Selectores
export const selectAuth = (s) => s.auth
export const selectUser = (s) => s.auth.user
export const selectToken = (s) => s.auth.token
export const selectIsAuth = (s) => !!s.auth.token
export const selectInitialized = (s) => s.auth.initialized
export const selectAuthError = (s) => s.auth.error
export const selectAuthStatus = (s) => s.auth.status

export default authSlice.reducer
