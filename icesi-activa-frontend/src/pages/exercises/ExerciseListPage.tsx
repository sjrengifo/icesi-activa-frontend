import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as exerciseApi from '../../api/exercises'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { SearchBar } from '../../components/forms/SearchBar'
import { FilterTabs } from '../../components/forms/FilterTabs'
import { Modal } from '../../components/ui/Modal'
import { ExerciseCard } from './ExerciseCard'

const TYPE_FILTERS = [
  { label: 'Todos', value: '' },
  { label: 'Cardio', value: 'CARDIO' },
  { label: 'Fuerza', value: 'STRENGTH' },
  { label: 'Movilidad', value: 'MOBILITY' },
]

export default function ExerciseListPage() {
  const { isTrainer } = useAuth()
  const canManage = isTrainer()
  const fetchFn = canManage ? exerciseApi.getAllExercises : exerciseApi.getExercises
  const { data: exercises, loading, error, refetch } = useFetch(fetchFn)

  const [search, setSearch] = useState('')
  const [activeType, setActiveType] = useState('')
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const filtered = (exercises ?? []).filter((ex) => {
    const name = (ex.name ?? ex.exerciseName ?? '').toLowerCase()
    const type = ex.type ?? ex.exerciseType ?? ''
    return name.includes(search.toLowerCase()) && (activeType === '' || type === activeType)
  })

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await exerciseApi.deleteExercise(deleteId)
      setDeleteId(null)
      refetch()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Ejercicios</h1>
        {canManage && <Link to="/exercises/new" className="btn btn-primary">+ Nuevo Ejercicio</Link>}
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar ejercicio..." />
        </div>
      </div>

      <FilterTabs options={TYPE_FILTERS} active={activeType} onChange={setActiveType} />

      {loading && <Spinner />}
      {error && <Alert type="error">Error al cargar ejercicios.</Alert>}
      {!loading && !error && filtered.length === 0 && (
        <EmptyState icon="💪" message="No se encontraron ejercicios." />
      )}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid-auto">
          {filtered.map((ex) => (
            <ExerciseCard key={ex.id} exercise={ex} canManage={canManage} onDelete={setDeleteId} />
          ))}
        </div>
      )}

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Eliminar ejercicio">
        <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>¿Seguro que deseas eliminar este ejercicio? Esta acción no se puede deshacer.</p>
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
