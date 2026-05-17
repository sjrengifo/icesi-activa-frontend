import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as eventApi from '../../api/events'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { FilterTabs } from '../../components/forms/FilterTabs'
import { EventCard } from './EventCard'

const TYPE_FILTERS = [
  { label: 'Todos', value: '' },
  { label: 'Clases', value: 'CLASS' },
  { label: 'Talleres', value: 'WORKSHOP' },
  { label: 'Torneos', value: 'TOURNAMENT' },
]

export default function EventListPage() {
  const { isTrainer } = useAuth()
  const canManage = isTrainer()

  const { data: events, loading, error, refetch } = useFetch(eventApi.getEvents)
  const { data: myEvents } = useFetch(eventApi.getMyEvents)

  const [activeType, setActiveType] = useState('')
  const [actioning, setActioning] = useState(null)

  const myEventIds = new Set((myEvents ?? []).map((e) => e.id))

  const filtered = (events ?? []).filter((e) => !activeType || (e.type ?? e.eventType) === activeType)

  const handleRegister = async (id) => {
    setActioning(id)
    try {
      await eventApi.registerForEvent(id)
      refetch()
    } finally {
      setActioning(null)
    }
  }

  const handleCancel = async (id) => {
    setActioning(id)
    try {
      await eventApi.cancelRegistration(id)
      refetch()
    } finally {
      setActioning(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar eventos.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Eventos</h1>
        {canManage && <Link to="/events/new" className="btn btn-primary">+ Nuevo Evento</Link>}
      </div>

      {myEvents && myEvents.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="section-title">Mis Eventos</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
            {myEvents.map((e) => (
              <Link key={e.id} to={`/events/${e.id}`} style={{
                padding: '4px 12px',
                background: 'rgba(34,211,238,.1)',
                border: '1px solid rgba(34,211,238,.3)',
                borderRadius: '20px',
                fontSize: '0.83rem',
                color: 'var(--accent2)',
                textDecoration: 'none',
              }}>
                {e.name ?? e.eventName}
              </Link>
            ))}
          </div>
        </div>
      )}

      <FilterTabs options={TYPE_FILTERS} active={activeType} onChange={setActiveType} />

      {filtered.length === 0 ? (
        <EmptyState icon="📅" message="No hay eventos disponibles." />
      ) : (
        <div className="grid-auto">
          {filtered.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              isRegistered={myEventIds.has(ev.id)}
              canManage={canManage}
              onRegister={actioning === ev.id ? () => {} : handleRegister}
              onCancel={actioning === ev.id ? () => {} : handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  )
}
