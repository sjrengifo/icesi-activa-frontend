import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/forms/FormField'
import { PasswordInput } from '../../components/forms/PasswordInput'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/home')
    } catch (err) {
      const backendMsg = err?.response?.data?.message
      const status = err?.response?.status
      if (status === 401 || status === 400) {
        setError(backendMsg || 'Credenciales inválidas. Verifica tu email y contraseña.')
      } else if (status >= 500) {
        setError('El servidor no está disponible en este momento. Inténtalo más tarde.')
      } else {
        setError(backendMsg || 'No se pudo iniciar sesión. Inténtalo nuevamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '100vh' }}>
      {/* Hero side */}
      <div style={{
        background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem',
        color: '#0d0f14',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏋️</div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '2.5rem', fontWeight: 800, color: '#0d0f14', marginBottom: '0.75rem' }}>
          Icesi Activa
        </h1>
        <p style={{ fontSize: '1.05rem', opacity: 0.8, marginBottom: '2rem', color: '#0d0f14' }}>
          Tu plataforma de bienestar universitario
        </p>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {['Rutinas personalizadas', 'Seguimiento de progreso', 'Conexión con entrenadores', 'Eventos y espacios'].map((item) => (
            <li key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem', color: '#0d0f14' }}>
              <span>✓</span> {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Form side */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--bg)' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <h2 style={{ marginBottom: '0.4rem' }}>Iniciar Sesión</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            Accede con tu cuenta institucional
          </p>

          {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}

          <form onSubmit={handleSubmit} style={{ marginTop: error ? '1rem' : 0 }}>
            <FormField label="Correo institucional" required>
              <input
                className="form-control"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="usuario@icesi.edu.co"
                required
              />
            </FormField>

            <FormField label="Contraseña" required>
              <PasswordInput
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </FormField>

            <Button type="submit" fullWidth loading={loading} style={{ marginTop: '0.5rem' }}>
              {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </Button>
          </form>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
            ¿No tienes cuenta?{' '}
            <Link to="/register">Regístrate</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
