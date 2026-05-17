import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as assignmentsApi from '../../api/assignments'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'

export default function TrainerAssignedUsersPage() {
  const { user } = useAuth()
  const { data: assignments, loading, error } = useFetch(() => assignmentsApi.getTrainerAssignments(user?.id), [user?.id])

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar usuarios asignados.</Alert></div>

  const active = (assignments ?? []).filter((a) => a.active ?? a.isActive)

  return (
    <div className="page">
      <div className="page-header"><h1>Usuarios Asignados</h1></div>

      {active.length === 0 ? (
        <EmptyState icon="👥" message="No tienes usuarios asignados actualmente." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Usuario</th><th>Asignado desde</th><th>Estado</th><th /></tr>
            </thead>
            <tbody>
              {active.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Avatar name={a.userName ?? a.user?.name ?? 'U'} size="sm" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{a.userName ?? a.user?.name ?? `Usuario #${a.userId}`}</div>
                        <div className="text-xs text-muted">{a.userEmail ?? a.user?.email ?? ''}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-muted text-sm">{a.assignmentDate ? new Date(a.assignmentDate).toLocaleDateString('es-CO') : '—'}</td>
                  <td><Badge color="green">Activo</Badge></td>
                  <td>
                    <Link to={`/trainer/users/${a.userId ?? a.user?.id}`} className="btn btn-sm btn-info">Ver Perfil</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
