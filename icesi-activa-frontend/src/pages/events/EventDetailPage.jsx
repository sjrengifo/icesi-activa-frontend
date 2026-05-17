import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as eventApi from '../../api/events'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'

export default function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isTrainer } = useAuth()

  const { data: event, loading, error, refetch } = useFetch(() => eventApi.getEventById(id), [id])
  const { data: myEvents, refetch: refetchMy } = useFetch(eventApi.getMyEvents)

  const [actioning, setActioning] = useState(false)
  const [actionError, setActionError] = useState('')

  const isRegistered = (myEvents ?? []).some((e) => e.id === Number(id))

  const handleRegister = async () => {
    setActioning(true)
    setActionError('')
    try {
      await eventApi.registerForEvent(id)
      refetch()
      refetchMy()
    } catch (err) {
      setActionError(err?.response?.data?.message ?? 'Error al inscribirse.')
    } finally {
      setActioning(false)
    }
  }

  const handleCancel = async () => {
    setActioning(true)
    setActionError('')
    try {
      await eventApi.cancelRegistration(id)
      refetch()
      refetchMy()
    } catch (err) {
      setActionError(err?.response?.data?.message ?? 'Error al cancelar inscripción.')
    } finally {
      setActioning(false)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">No se pudo cargar el evento.</Alert></div>
  if (!event) return null

  const type = event.type ?? event.eventType ?? ''
  const capacity = event.maxCapacity ?? event.capacity
  const enrolled = event.currentEnrolled ?? 0
  const isFull = capacity && enrolled >= capacity

  return (
    <div className="page-mid">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1rem' }}>← Volver</button>

      <div style={{
        height: '200px',
        borderRadius: 'var(--radius-lg)',
        background: event.imageUrl
          ? `url(${event.imageUrl}) center/cover`
          : 'linear-gradient(135deg, var(--accent2), var(--accent3))',
        display: 'flex',
        alignItems: 'flex-end',
        padding: '1.5rem',
        marginBottom: '1.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.7), transparent)' }} />
        <div style={{ position: 'relative' }}>
          <h1 style={{ fontSize: '1.75rem', color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,.5)' }}>{event.name ?? event.eventName}</h1>
          <Badge color="blue">{type}</Badge>
        </div>
      </div>

      {actionError && <Alert type="error" onClose={() => setActionError('')}>{actionError}</Alert>}

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="text-muted text-xs" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Fecha y hora</div>
          <div style={{ fontWeight: 600 }}>
            {event.eventDate ? new Date(event.eventDate).toLocaleString('es-CO') : '—'}
          </div>
          <div className="text-muted text-sm">{event.durationMinutes} minutos</div>
        </div>
        <div className="card">
          <div className="text-muted text-xs" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Capacidad</div>
          <div style={{ fontWeight: 600 }}>{enrolled} / {capacity ?? '∞'}</div>
          {capacity && (
            <div className="capacity-bar" style={{ marginTop: '0.5rem' }}>
              <div className={`capacity-bar-fill ${isFull ? 'full' : ''}`} style={{ width: `${Math.min((enrolled/capacity)*100,100)}%` }} />
            </div>
          )}
        </div>
        {(event.priceAmount ?? event.price) != null && (
          <div className="card">
            <div className="text-muted text-xs" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Precio</div>
            <div style={{ fontWeight: 600, color: 'var(--accent)' }}>
              {(event.priceAmount ?? event.price) > 0 ? `$${event.priceAmount ?? event.price}` : 'Gratuito'}
            </div>
          </div>
        )}
        {event.space && (
          <div className="card">
            <div className="text-muted text-xs" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Espacio</div>
            <div style={{ fontWeight: 600 }}>{event.space.name ?? event.space.spaceName}</div>
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p className="form-label" style={{ marginBottom: '0.5rem' }}>Descripción</p>
        <p style={{ lineHeight: 1.7 }}>{event.description ?? event.eventDesc}</p>
      </div>

      {!isTrainer() && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {isRegistered ? (
            <Button variant="danger" loading={actioning} onClick={handleCancel}>
              Cancelar mi inscripción
            </Button>
          ) : isFull ? (
            <Button disabled>Evento lleno</Button>
          ) : (
            <Button loading={actioning} onClick={handleRegister}>
              Inscribirse
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
