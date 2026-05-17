import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', flexDirection: 'column', gap: '1rem', background: 'var(--bg)', textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: '4rem' }}>🚫</div>
      <h1>Acceso no autorizado</h1>
      <p style={{ color: 'var(--muted)' }}>No tienes permisos para acceder a esta sección.</p>
      <Link to="/home" className="btn btn-primary">Volver al inicio</Link>
    </div>
  )
}
