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

interface ApiError {
  response?: { data?: { message?: string } }
}

/**
 * Vitrina TailwindCSS: la página de registro está expresada 100% con
 * utilidades Tailwind apuntando a nuestros tokens (`bg-bg`, `text-muted`,
 * `text-accent`, `rounded-app-lg`, `font-display`). Mantiene la misma
 * estética negro/verde/blanco que login y el design-system existente.
 */
export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', roleName: 'STUDENT',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setLoading(true)
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        roleName: form.roleName,
      })
      await login(form.email, form.password)
      navigate('/home')
    } catch (err) {
      const e2 = err as ApiError
      setError(e2?.response?.data?.message ?? 'Error al registrarse. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-8">
      <div className="w-full max-w-[480px]">
        <Link
          to="/login"
          className="text-muted text-sm inline-flex items-center gap-1.5 mb-6 hover:text-accent transition-colors"
        >
          ← Volver al inicio
        </Link>

        <div className="bg-card border border-border rounded-app-lg p-8 sm:p-10 shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-app bg-accent/10 border border-accent/30 text-2xl mb-4">
              🏋️
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white m-0">
              Crear Cuenta
            </h2>
            <p className="text-muted text-sm mt-2">Únete a Icesi Activa</p>
          </div>

          {error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <FormField label="Nombre completo" required>
              <input
                className="form-control"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Tu nombre completo"
                required
              />
            </FormField>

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

            <div className="form-row">
              <FormField label="Contraseña" required>
                <PasswordInput
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </FormField>
              <FormField label="Confirmar contraseña" required>
                <PasswordInput
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
              </FormField>
            </div>

            <FormField label="Tipo de usuario" required>
              <select
                className="form-control"
                name="roleName"
                value={form.roleName}
                onChange={handleChange}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </FormField>

            <Button type="submit" fullWidth loading={loading}>
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </Button>
          </form>

          <p className="mt-5 text-center text-muted text-sm">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-accent font-medium hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
