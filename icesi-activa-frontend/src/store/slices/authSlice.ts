import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import * as authApi from '../../api/auth'
import type { AuthUser, LoginResponse, MeResponse } from '../../types/dto'
import type { RootState } from '../types'

export interface AuthError {
  status?: number | string
  message: string
}

export type AuthStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface AuthState {
  user: AuthUser | null
  token: string | null
  status: AuthStatus
  error: AuthError | null
  initialized: boolean
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
  initialized: false,
}

export interface LoginArgs {
  email: string
  password: string
}

interface ApiErrorShape {
  response?: {
    status?: number
    data?: { message?: string }
  }
}

export const loginThunk = createAsyncThunk<
  LoginResponse,
  LoginArgs,
  { rejectValue: AuthError }
>('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const data = await authApi.login(email, password)
    return data
  } catch (err) {
    const e = err as ApiErrorShape
    const status = e?.response?.status
    const message = e?.response?.data?.message
      ?? (status === 401 ? 'Credenciales inválidas.' : 'No se pudo iniciar sesión.')
    return rejectWithValue({ status, message })
  }
})

export const validateTokenThunk = createAsyncThunk<
  MeResponse,
  void,
  { rejectValue: number | 'unknown' }
>('auth/validateToken', async (_arg, { rejectWithValue }) => {
  try {
    const me = await authApi.getMe()
    return me
  } catch (err) {
    const e = err as ApiErrorShape
    return rejectWithValue(e?.response?.status ?? 'unknown')
  }
})

interface HydratePayload {
  token: string
  user: AuthUser | null
}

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
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload
    },
    hydrateFromLegacy(state, action: PayloadAction<HydratePayload>) {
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
        state.user = action.payload
        state.error = null
        state.initialized = true
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? { message: 'Error de autenticación.' }
      })
      .addCase(validateTokenThunk.fulfilled, (state, action) => {
        state.user = { ...(state.user ?? {} as AuthUser), ...action.payload }
        state.initialized = true
      })
      .addCase(validateTokenThunk.rejected, (state) => {
        state.user = null
        state.token = null
        state.status = 'idle'
        state.initialized = true
      })
  },
})

export const { logout, setUser, hydrateFromLegacy, markInitialized } = authSlice.actions

// Selectores
export const selectAuth = (s: RootState) => s.auth
export const selectUser = (s: RootState) => s.auth.user
export const selectToken = (s: RootState) => s.auth.token
export const selectIsAuth = (s: RootState) => !!s.auth.token
export const selectInitialized = (s: RootState) => s.auth.initialized
export const selectAuthError = (s: RootState) => s.auth.error
export const selectAuthStatus = (s: RootState) => s.auth.status

export default authSlice.reducer
