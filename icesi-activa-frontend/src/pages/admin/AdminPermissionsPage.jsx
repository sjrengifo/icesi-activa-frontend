import { useFetch } from '../../hooks/useFetch'
import * as permsApi from '../../api/permissions'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'

const RESOURCE_COLOR = { USER: 'blue', ROLE: 'purple', EXERCISE: 'green', ROUTINE: 'cyan', EVENT: 'orange', SPACE: 'yellow' }

export default function AdminPermissionsPage() {
  const { data: permissions, loading, error } = useFetch(permsApi.getPermissions)

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar permisos.</Alert></div>

  return (
    <div className="page">
      <div className="page-header"><h1>Permisos del Sistema</h1></div>

      {permissions?.length === 0 ? (
        <EmptyState icon="🔑" message="No hay permisos configurados." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Recurso</th>
                <th>Acción</th>
                <th>Descripción</th>
              </tr>
            </thead>
            <tbody>
              {(permissions ?? []).map((p) => {
                const name = p.permissionName ?? p.name
                const resource = p.resourceName ?? p.resource
                const action = p.actionName ?? p.action
                const description = p.descriptionText ?? p.description
                return (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 500 }}>{name}</td>
                    <td><Badge color={RESOURCE_COLOR[resource] ?? 'gray'}>{resource}</Badge></td>
                    <td><Badge color="gray">{action}</Badge></td>
                    <td className="text-muted text-sm">{description ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
