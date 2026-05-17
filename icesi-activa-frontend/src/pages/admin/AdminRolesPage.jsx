import { useFetch } from '../../hooks/useFetch'
import { Link } from 'react-router-dom'
import * as rolesApi from '../../api/roles'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'

export default function AdminRolesPage() {
  const { data: roles, loading, error } = useFetch(rolesApi.getRoles)

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar roles.</Alert></div>

  return (
    <div className="page">
      <div className="page-header"><h1>Roles del Sistema</h1></div>

      {roles?.length === 0 ? (
        <EmptyState icon="🏷️" message="No hay roles configurados." />
      ) : (
        <div className="grid-auto-lg">
          {(roles ?? []).map((role) => (
            <div key={role.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1rem' }}>{role.name}</h3>
                <Badge color={(role.active ?? role.isActive) ? 'green' : 'red'}>
                  {(role.active ?? role.isActive) ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>
              {role.description && <p className="text-muted text-sm">{role.description}</p>}
              <div style={{ flex: 1 }}>
                <p className="text-xs text-muted" style={{ marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Permisos</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                  {(role.permissions ?? []).slice(0, 8).map((p) => (
                    <span key={p.id ?? p.name ?? p} className="chip" style={{ fontSize: '0.72rem' }}>{p.name ?? p}</span>
                  ))}
                  {(role.permissions ?? []).length > 8 && (
                    <span className="chip" style={{ fontSize: '0.72rem' }}>+{(role.permissions ?? []).length - 8} más</span>
                  )}
                </div>
              </div>
              <Link to={`/admin/roles/${role.id}`} className="btn btn-sm btn-info" style={{ marginTop: 'auto' }}>Ver detalles</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
