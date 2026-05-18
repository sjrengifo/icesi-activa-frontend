import api from './axios'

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
  // 1. Load jsPDF dynamically (code-split) and fetch data in parallel
  const [{ jsPDF }, [reportRes, progressRes, statsRes]] = await Promise.all([
    import('jspdf'),
    Promise.all([
    api.get(`/reports/${id}`),
    api.get('/progress/my').catch(() => ({ data: [] })),
    api.get('/progress/my/stats').catch(() => ({ data: {} })),
    ]),
  ])

  const r = reportRes.data
  const allProgress = progressRes.data ?? []
  const stats = statsRes.data ?? {}

  // Filter progress entries within the report date range
  const start = r.startDate ? new Date(r.startDate) : null
  const end = r.endDate ? new Date(r.endDate) : null
  const progress = allProgress.filter((p) => {
    if (!start || !end) return true
    const session = p.workoutSessionId // date not in ProgressResponseDto; include all
    return session !== undefined
  })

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
    ['Total de sesiones', stats.totalSessions ?? progress.length ?? '—'],
    ['Ejercicios completados', stats.completedExercises ?? stats.totalExercises ?? '—'],
    ['Esfuerzo promedio', stats.avgEffort ? `${Number(stats.avgEffort).toFixed(1)} / 10` : '—'],
  ]

  const boxW = (W - margin * 2 - 8) / summaryItems.length
  summaryItems.forEach(([label, value], i) => {
    const bx = margin + i * (boxW + 4)
    doc.setFillColor(235, 250, 240)
    doc.setDrawColor(74, 222, 128)
    doc.setLineWidth(0.3)
    doc.roundedRect(bx, y, boxW, 16, 2, 2, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.setTextColor(13, 90, 50)
    doc.text(String(value), bx + boxW / 2, y + 8, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(60, 100, 70)
    doc.text(label, bx + boxW / 2, y + 13, { align: 'center' })
  })
  y += 22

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
    const cols = ['Ejercicio', 'Series', 'Reps', 'Peso (kg)', 'Esfuerzo', 'Estado']
    const colW = [60, 18, 18, 24, 24, 24]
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
      const row = [
        (p.exerciseName ?? `Ej. #${p.exerciseId ?? '—'}`).slice(0, 28),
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
  const pageCount = doc.internal.getNumberOfPages()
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
