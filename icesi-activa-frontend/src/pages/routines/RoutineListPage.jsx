import PropTypes from 'prop-types'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as routineApi from '../../api/routines'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { RoutineCard } from './RoutineCard'

export default function RoutineListPage({ showTemplates }) {
  const { data: myRoutines, loading: l1, error: e1, refetch: r1 } = useFetch(routineApi.getMyRoutines)
  const { data: templates, loading: l2, error: e2 } = useFetch(routineApi.getTemplates)

  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [adopting, setAdopting] = useState(null)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await routineApi.deleteRoutine(deleteId)
      setDeleteId(null)
      r1()
    } finally {
      setDeleting(false)
    }
  }

  const handleAdopt = async (templateId) => {
    setAdopting(templateId)
    try {
      await routineApi.adoptTemplate(templateId)
      r1()
    } finally {
      setAdopting(null)
    }
  }

  const loading = l1 || l2
  const error = e1 || e2

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar rutinas.</Alert></div>

  return (
    <div className="page">
      {!showTemplates && (
        <>
          <div className="page-header">
            <h1>Mis Rutinas</h1>
            <Link to="/routines/new" className="btn btn-primary">+ Nueva Rutina</Link>
          </div>

          {myRoutines?.length === 0 ? (
            <EmptyState icon="📋" message="Aún no tienes rutinas. ¡Crea una o adopta una plantilla!" />
          ) : (
            <div className="grid-auto">
              {(myRoutines ?? []).map((r) => (
                <RoutineCard key={r.id} routine={r} canManage onDelete={setDeleteId} />
              ))}
            </div>
          )}

          <div style={{ marginTop: '2.5rem' }}>
            <div className="section-title">Plantillas disponibles</div>
            {templates?.length === 0 ? (
              <EmptyState icon="📝" message="No hay plantillas disponibles." />
            ) : (
              <div className="grid-auto">
                {(templates ?? []).map((t) => (
                  <RoutineCard key={t.id} routine={t} onAdopt={adopting === t.id ? null : handleAdopt} />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {showTemplates && (
        <>
          <div className="page-header"><h1>Plantillas de Rutinas</h1></div>
          {templates?.length === 0 ? (
            <EmptyState icon="📝" message="No hay plantillas disponibles." />
          ) : (
            <div className="grid-auto">
              {(templates ?? []).map((t) => (
                <RoutineCard key={t.id} routine={t} onAdopt={handleAdopt} />
              ))}
            </div>
          )}
        </>
      )}

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Eliminar rutina">
        <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>¿Seguro que deseas eliminar esta rutina?</p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancelar</button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

RoutineListPage.propTypes = {
  showTemplates: PropTypes.bool,
}
