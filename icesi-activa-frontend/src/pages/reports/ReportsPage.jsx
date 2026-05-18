import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as reportsApi from '../../api/reports'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'

const TYPE_LABEL = { WEEKLY: 'Semanal', MONTHLY: 'Mensual', PROGRESS: 'Progreso', EXERCISE: 'Ejercicio' }

export default function ReportsPage() {
  const { data: reports, loading, error, refetch } = useFetch(reportsApi.getMyReports)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ reportType: 'WEEKLY', startDate: '', endDate: '' })
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState('')
  const [downloading, setDownloading] = useState(null)
  const [downloadError, setDownloadError] = useState('')

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleGenerate = async (e) => {
    e.preventDefault()
    setGenError('')
    setGenerating(true)
    try {
      await reportsApi.generateReport({
        reportType: form.reportType,
        startDate: form.startDate,
        endDate: form.endDate,
        includeCharts: true,
      })
      setShowModal(false)
      refetch()
    } catch (err) {
      setGenError(err?.response?.data?.message ?? 'Error al generar el reporte.')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async (report) => {
    setDownloadError('')
    setDownloading(report.id)
    try {
      await reportsApi.downloadReport(report.id, report.reportTitle ?? 'reporte')
    } catch {
      setDownloadError('No se pudo descargar el reporte. Intenta nuevamente.')
    } finally {
      setDownloading(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar reportes.</Alert></div>

  return (
    <div className="page-mid">
      <div className="page-header">
        <h1>Mis Reportes</h1>
        <Button onClick={() => setShowModal(true)}>+ Generar Reporte</Button>
      </div>

      {downloadError && <Alert type="error" onClose={() => setDownloadError('')}>{downloadError}</Alert>}

      {(reports ?? []).length === 0 ? (
        <EmptyState icon="📄" message="No tienes reportes generados." action={
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>Generar mi primer reporte</button>
        } />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Tipo</th>
                <th>Período</th>
                <th>Generado</th>
                <th>Descarga</th>
              </tr>
            </thead>
            <tbody>
              {(reports ?? []).map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{r.reportTitle ?? '—'}</td>
                  <td><Badge color="blue">{TYPE_LABEL[r.reportType] ?? r.reportType ?? '—'}</Badge></td>
                  <td className="text-muted text-sm">
                    {r.startDate ? new Date(r.startDate).toLocaleDateString('es-CO') : '—'} →{' '}
                    {r.endDate ? new Date(r.endDate).toLocaleDateString('es-CO') : '—'}
                  </td>
                  <td className="text-muted text-sm">
                    {r.generationDate ? new Date(r.generationDate).toLocaleString('es-CO') : '—'}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-info"
                      onClick={() => handleDownload(r)}
                      disabled={downloading === r.id}
                    >
                      {downloading === r.id ? '...' : '⬇ Descargar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Generar Reporte">
        {genError && <Alert type="error">{genError}</Alert>}
        <form onSubmit={handleGenerate} style={{ marginTop: '1rem' }}>
          <FormField label="Tipo" required>
            <select className="form-control" name="reportType" value={form.reportType} onChange={handleChange}>
              <option value="WEEKLY">Semanal</option>
              <option value="MONTHLY">Mensual</option>
              <option value="PROGRESS">Progreso general</option>
              <option value="EXERCISE">Por ejercicio</option>
            </select>
          </FormField>
          <div className="form-row">
            <FormField label="Desde" required>
              <input className="form-control" type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
            </FormField>
            <FormField label="Hasta" required>
              <input className="form-control" type="date" name="endDate" value={form.endDate} onChange={handleChange} required />
            </FormField>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
            <Button type="submit" loading={generating}>Generar</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
