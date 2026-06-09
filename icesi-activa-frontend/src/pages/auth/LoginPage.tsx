import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { PasswordInput } from '../../components/forms/PasswordInput'
import './login.css'

const HERO_FEATURES = [
  { icon: '📊', label: 'Seguimiento de progreso en tiempo real' },
  { icon: '🤝', label: 'Entrenadores certificados a tu disposición' },
  { icon: '📅', label: 'Eventos y espacios del campus al instante' },
]

interface ApiError {
  response?: {
    status?: number
    data?: { message?: string }
  }
}

/**
 * UI inspirada en la vista Thymeleaf del backend (`auth/login.html`).
 * Paleta dominante: negro (`--bg`), verde (`--accent`) y blanco/grises.
 * Estructura split-screen: hero a la izquierda con badge + título Syne +
 * features, formulario minimalista a la derecha. En mobile (<900px) el
 * hero se oculta y queda solo el form.
 */
export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/home')
    } catch (err) {
      const e2 = err as ApiError
      const backendMsg = e2?.response?.data?.message
      const status = e2?.response?.status
      if (status === 401 || status === 400) {
        setError(backendMsg || 'Credenciales inválidas. Verifica tu email y contraseña.')
      } else if (status && status >= 500) {
        setError('El servidor no está disponible en este momento. Inténtalo más tarde.')
      } else {
        setError(backendMsg || 'No se pudo iniciar sesión. Inténtalo nuevamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* ── Hero izquierdo ─────────────────────────────────────────── */}
      <aside className="login-hero">
        <div className="login-hero-badge">🏫 Universidad Icesi</div>

        <h1 className="login-hero-title">
          Tu plataforma de <span className="accent">actividad física</span> universitaria
        </h1>

        <p className="login-hero-lead">
          Gestiona rutinas, registra tu progreso y conéctate con entrenadores
          certificados desde un único lugar.
        </p>

        <ul className="login-hero-features">
          {HERO_FEATURES.map((f) => (
            <li key={f.label} className="login-hero-feat">
              <span className="feat-icon" aria-hidden>{f.icon}</span>
              <span>{f.label}</span>
            </li>
          ))}
        </ul>

        <div className="login-hero-footer">
          © {new Date().getFullYear()} · Icesi Activa
        </div>
      </aside>

      {/* ── Form derecho ───────────────────────────────────────────── */}
      <main className="login-form-side">
        <div className="login-box">
          <div className="login-brand">
            <span className="brand-icon" aria-hidden>🏋️</span>
            Icesi Activa
          </div>

          <h2 className="login-title">Bienvenido de vuelta</h2>
          <p className="login-subtitle">Inicia sesión con tu cuenta institucional</p>

          {error && (
            <div role="alert" className="login-alert">
              <span className="login-alert-icon" aria-hidden>⚠️</span>
              <span>{error}</span>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setError('')}
              >
                ✕
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <div>
              <label className="form-label" htmlFor="login-email">
                Correo institucional
              </label>
              <input
                id="login-email"
                className="form-control"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="usuario@icesi.edu.co"
                autoComplete="username"
                autoFocus
                required
              />
            </div>

            <div>
              <label className="form-label" htmlFor="login-password">
                Contraseña
              </label>
              <PasswordInput
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="login-options">
              <label>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Recordarme
              </label>
              <span className="text-xs">¿Olvidaste tu contraseña?</span>
            </div>

            <button type="submit" className="login-cta" disabled={loading}>
              {loading ? (
                <>
                  <span className="login-cta-spinner" aria-hidden />
                  Ingresando…
                </>
              ) : (
                <>Iniciar sesión <span aria-hidden>→</span></>
              )}
            </button>
          </form>

          <p className="login-footer">
            ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
