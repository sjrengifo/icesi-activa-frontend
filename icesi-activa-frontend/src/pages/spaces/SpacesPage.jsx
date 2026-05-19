import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as spacesApi from '../../api/spaces'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'
import { FilterTabs } from '../../components/forms/FilterTabs'

const SPACE_TYPES = ['TODOS', 'GYM', 'POOL', 'COURT', 'FIELD', 'STUDIO', 'OTHER']

const TYPE_ICON = {
  GYM: '🏋️',
  POOL: '🏊',
  COURT: '🏀',
  FIELD: '⚽',
  STUDIO: '🧘',
  OTHER: '🏟️',
}

const TYPE_COLOR = {
  GYM: 'green',
  POOL: 'blue',
  COURT: 'orange',
  FIELD: 'green',
  STUDIO: 'purple',
  OTHER: 'gray',
}

const TYPE_LABEL = {
  GYM: 'Gimnasio',
  POOL: 'Piscina',
  COURT: 'Cancha',
  FIELD: 'Campo',
  STUDIO: 'Estudio',
  OTHER: 'Otro',
}

export default function SpacesPage() {
  const [activeType, setActiveType] = useState('TODOS')
  const { data: spaces, loading, error } = useFetch(spacesApi.getSpaces)

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar espacios.</Alert></div>

  const list = (spaces ?? []).filter(
    (s) => activeType === 'TODOS' || (s.type ?? s.spaceType) === activeType
  )

  return (
    <div className="page">
      <div className="page-header">
        <h1>Espacios del Campus</h1>
      </div>

      <FilterTabs
        options={SPACE_TYPES.map((t) => ({ value: t, label: t === 'TODOS' ? 'Todos' : (TYPE_LABEL[t] ?? t) }))}
        active={activeType}
        onChange={setActiveType}
      />

      {list.length === 0 ? (
        <EmptyState icon="🏟️" message="No hay espacios disponibles para este tipo." />
      ) : (
        <div className="grid-auto" style={{ marginTop: '1.5rem' }}>
          {list.map((space) => {
            const type = space.type ?? space.spaceType ?? 'OTHER'
            return (
              <div key={space.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '2rem' }}>{TYPE_ICON[type] ?? '🏟️'}</span>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{space.name ?? space.spaceName}</h3>
                    <Badge color={TYPE_COLOR[type] ?? 'gray'}>{TYPE_LABEL[type] ?? type}</Badge>
                  </div>
                </div>

                {(space.description ?? space.location) && (
                  <p className="text-muted text-sm">{space.description ?? space.location}</p>
                )}

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {space.capacity && (
                    <div>
                      <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Capacidad</div>
                      <div style={{ fontWeight: 600 }}>{space.capacity} personas</div>
                    </div>
                  )}
                  {(space.openingTime ?? space.openTime) && (
                    <div>
                      <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Horario</div>
                      <div style={{ fontWeight: 600 }}>
                        {space.openingTime ?? space.openTime} – {space.closingTime ?? space.closeTime}
                      </div>
                    </div>
                  )}
                  {(space.openAccess !== undefined) && (
                    <div>
                      <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Acceso</div>
                      <Badge color={space.openAccess ? 'green' : 'orange'}>
                        {space.openAccess ? 'Libre' : 'Reserva'}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
