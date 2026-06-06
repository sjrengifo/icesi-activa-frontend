import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { register } from '../../api/auth'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/forms/FormField'
import { PasswordInput } from '../../components/forms/PasswordInput'

const ROLES = [
  { value: 'STUDENT', label: 'Estudiante' },
  { value: 'EMPLOYEE', label: 'Colaborador/Empleado' },
]

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', roleName: 'STUDENT' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setLoading(true)
    try {
      await register({ name: form.name, email: form.email, password: form.password, roleName: form.roleName })
      await login(form.email, form.password)
      navigate('/home')
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Error al registrarse. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <Link to="/login" style={{ color: 'var(--muted)', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>
          ← Volver al inicio
        </Link>

        <div className="card card-lg">
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏋️</div>
            <h2>Crear Cuenta</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Únete a Icesi Activa</p>
          </div>

          {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}

          <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
            <FormField label="Nombre completo" required>
              <input className="form-control" type="text" name="name" value={form.name} onChange={handleChange} placeholder="Tu nombre completo" required />
            </FormField>

            <FormField label="Correo institucional" required>
              <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} placeholder="usuario@icesi.edu.co" required />
            </FormField>

            <div className="form-row">
              <FormField label="Contraseña" required>
                <PasswordInput name="password" value={form.password} onChange={handleChange} placeholder="••••••••" required minLength={6} />
              </FormField>
              <FormField label="Confirmar contraseña" required>
                <PasswordInput name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="••••••••" required />
              </FormField>
            </div>

            <FormField label="Tipo de usuario" required>
              <select className="form-control" name="roleName" value={form.roleName} onChange={handleChange}>
                {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </FormField>

            <Button type="submit" fullWidth loading={loading}>
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </Button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.88rem' }}>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
