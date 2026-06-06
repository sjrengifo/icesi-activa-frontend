import api, { getCurrentUser } from './axios'

export const getMyReports = async () => {
  const res = await api.get('/reports/my')
  return res.data
}

export const getUserReports = async (userId) => {
  const res = await api.get(`/reports/user/${userId}`)
  return res.data
}

export const generateReport = async (data) => {
  const res = await api.post('/reports/generate', data)
  return res.data
}

/**
 * Generates and downloads a PDF for the given report using jsPDF.
 * Fetches report metadata + user progress data to populate the document.
 */
export const downloadReport = async (id, title = 'reporte') => {
  // 1. Load jsPDF en paralelo con el metadata del reporte. Necesitamos el
  // userId del reporte antes de pedir el progreso correcto.
  const [{ jsPDF }, reportRes] = await Promise.all([
    import('jspdf'),
    api.get(`/reports/${id}`),
  ])

  const r = reportRes.data

  // 2. Decidir la fuente de progreso/stats según el destinatario del reporte.
  // Si es un reporte para otro usuario (ej. un trainer lo generó para un
  // alumno asignado), pedimos los endpoints `/user/{id}/*`. Si es el reporte
  // del propio caller, usamos los `/my/*` que son siempre accesibles.
  // La identidad del caller la provee Redux a través del getter inyectado
  // en `api/axios.js`. Esto evita leer localStorage manualmente y mantiene
  // una sola fuente de verdad (redux-persist).
  const stored = getCurrentUser()
  const callerId = stored?.id
  const targetUserId = r.userId ?? callerId
  const isOther = callerId != null && targetUserId != null && targetUserId !== callerId

  const progressUrl = isOther ? `/progress/user/${targetUserId}` : '/progress/my'
  const statsUrl = isOther ? `/progress/user/${targetUserId}/stats` : '/progress/my/stats'

  const [progressRes, statsRes] = await Promise.all([
    api.get(progressUrl).catch(() => ({ data: [] })),
    api.get(statsUrl).catch(() => ({ data: {} })),
  ])

  const allProgress = progressRes.data ?? []
  const stats = statsRes.data ?? {}

  // Filter progress entries within the report date range.
  // ProgressResponseDto now exposes sessionDate (LocalDate ISO string).
  const start = r.startDate ? new Date(r.startDate) : null
  const end = r.endDate ? new Date(r.endDate) : null
  const inRange = (p) => {
    if (!start || !end) return true
    if (!p.sessionDate) return true   // datos viejos sin fecha: incluimos por compatibilidad
    const d = new Date(p.sessionDate)
    return d >= start && d <= end
  }
  const progress = allProgress.filter(inRange)

  // Derived metrics for the period
  const completedCount = progress.filter((p) => p.isCompleted ?? p.completed).length
  const completionRate = progress.length > 0
    ? Math.round((completedCount / progress.length) * 100)
    : 0
  const effortValues = progress.map((p) => p.effortLevel).filter((v) => v != null)
  const avgEffortInRange = effortValues.length > 0
    ? Number((effortValues.reduce((a, b) => a + Number(b), 0) / effortValues.length).toFixed(1))
    : null
  const distinctExercises = new Set(progress.map((p) => p.exerciseId).filter(Boolean)).size

  // 2. Build PDF
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const margin = 18
  let y = margin

  const LINE = 6
  const SECTION = 9

  // ── Header bar ──────────────────────────────────────────────────────────────
  doc.setFillColor(13, 15, 20)           // --bg dark
  doc.rect(0, 0, W, 28, 'F')
  doc.setTextColor(74, 222, 128)         // --accent green
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('ICESI ACTIVA', margin, 12)
  doc.setTextColor(200, 200, 200)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Universidad Icesi — Plataforma de Gestión Fitness', margin, 20)
  y = 38

  // ── Report title ────────────────────────────────────────────────────────────
  doc.setTextColor(20, 20, 20)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(r.reportTitle ?? title, margin, y)
  y += LINE + 2

  // ── Metadata table ──────────────────────────────────────────────────────────
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)

  const TYPE_LABEL = { WEEKLY: 'Semanal', MONTHLY: 'Mensual', PROGRESS: 'Progreso general', EXERCISE: 'Por ejercicio' }
  const meta = [
    ['Tipo', TYPE_LABEL[r.reportType] ?? r.reportType ?? '—'],
    ['Período', `${r.startDate ?? '—'} → ${r.endDate ?? '—'}`],
    ['Generado', r.generationDate ? new Date(r.generationDate).toLocaleString('es-CO') : '—'],
    ['Usuario', r.userName ?? '—'],
    ['Generado por', r.createdByName ?? '—'],
    ['Incluye gráficas', r.includeCharts ? 'Sí' : 'No'],
  ]

  doc.setFillColor(245, 247, 250)
  doc.rect(margin, y, W - margin * 2, meta.length * LINE + 4, 'F')
  y += 4
  meta.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(50, 50, 50)
    doc.text(`${label}:`, margin + 3, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(80, 80, 80)
    doc.text(String(value), margin + 42, y)
    y += LINE
  })
  y += 4

  // ── Stats summary ───────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(13, 15, 20)
  doc.text('Resumen de actividad', margin, y)
  y += 2
  doc.setDrawColor(74, 222, 128)
  doc.setLineWidth(0.5)
  doc.line(margin, y, W - margin, y)
  y += SECTION

  const summaryItems = [
    ['Registros en el periodo', progress.length],
    ['Ejercicios completados', completedCount],
    ['Tasa de finalización', `${completionRate}%`],
    ['Ejercicios distintos', distinctExercises],
    ['Esfuerzo prom. (periodo)', avgEffortInRange != null ? `${avgEffortInRange} / 10` : '—'],
    ['Esfuerzo prom. (histórico)', stats.avgEffortLevel != null ? `${Number(stats.avgEffortLevel).toFixed(1)} / 10` : '—'],
  ]

  // 2 filas de 3 cajas
  const perRow = 3
  const boxW = (W - margin * 2 - (perRow - 1) * 4) / perRow
  summaryItems.forEach(([label, value], i) => {
    const col = i % perRow
    const row = Math.floor(i / perRow)
    const bx = margin + col * (boxW + 4)
    const by = y + row * 20
    doc.setFillColor(235, 250, 240)
    doc.setDrawColor(74, 222, 128)
    doc.setLineWidth(0.3)
    doc.roundedRect(bx, by, boxW, 16, 2, 2, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.setTextColor(13, 90, 50)
    doc.text(String(value), bx + boxW / 2, by + 8, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(60, 100, 70)
    doc.text(label, bx + boxW / 2, by + 13, { align: 'center' })
  })
  y += Math.ceil(summaryItems.length / perRow) * 20 + 4

  // ── Progress table ──────────────────────────────────────────────────────────
  if (progress.length > 0) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(13, 15, 20)
    doc.text('Detalle de progreso', margin, y)
    y += 2
    doc.setDrawColor(74, 222, 128)
    doc.line(margin, y, W - margin, y)
    y += SECTION

    // Table header
    const cols = ['Fecha', 'Ejercicio', 'Series', 'Reps', 'Peso (kg)', 'Esfuerzo', 'Estado']
    const colW = [22, 48, 16, 16, 22, 22, 22]
    let cx = margin

    doc.setFillColor(13, 15, 20)
    doc.rect(margin, y - 4, W - margin * 2, LINE + 1, 'F')
    doc.setTextColor(74, 222, 128)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    cols.forEach((col, i) => {
      doc.text(col, cx + 1, y)
      cx += colW[i]
    })
    y += LINE

    // Table rows
    const rowsToShow = progress.slice(0, 40)
    rowsToShow.forEach((p, idx) => {
      if (y > 270) {
        doc.addPage()
        y = margin
      }
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 248)
        doc.rect(margin, y - 4, W - margin * 2, LINE, 'F')
      }
      cx = margin
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(40, 40, 40)
      const dateStr = p.sessionDate
        ? new Date(p.sessionDate).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
        : '—'
      const row = [
        dateStr,
        (p.exerciseName ?? `Ej. #${p.exerciseId ?? '—'}`).slice(0, 22),
        String(p.completedSets ?? '—'),
        String(p.completedReps ?? '—'),
        String(p.weightUsed ?? '—'),
        p.effortLevel ? `${p.effortLevel}/10` : '—',
        (p.isCompleted ?? p.completed) ? 'Completo' : 'Parcial',
      ]
      row.forEach((val, i) => {
        doc.text(val, cx + 1, y)
        cx += colW[i]
      })
      y += LINE
    })

    if (progress.length > 40) {
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8)
      doc.setTextColor(120, 120, 120)
      doc.text(`... y ${progress.length - 40} registros más`, margin, y + 2)
      y += LINE
    }
  } else {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(9)
    doc.setTextColor(130, 130, 130)
    doc.text('No hay registros de progreso en este período.', margin, y)
    y += LINE
  }

  // ── Footer ───────────────────────────────────────────────────────────────────
  // jsPDF expone `getNumberOfPages` en runtime sobre `internal`, pero los
  // typings oficiales no lo incluyen. Cast localizado para no contaminar
  // el resto del archivo.
  const pageCount: number = (doc.internal as unknown as { getNumberOfPages(): number }).getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFillColor(13, 15, 20)
    doc.rect(0, 287, W, 10, 'F')
    doc.setTextColor(150, 150, 150)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.text('Icesi Activa — Universidad Icesi', margin, 293)
    doc.text(`Página ${i} de ${pageCount}`, W - margin, 293, { align: 'right' })
  }

  // 3. Trigger download
  const filename = `${(r.reportTitle ?? title).replace(/[^a-z0-9_-]/gi, '_')}.pdf`
  doc.save(filename)
}
