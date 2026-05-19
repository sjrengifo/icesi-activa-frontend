# Objetivo 4 — Diseño de la aplicación

> **Scope:** Cubre el Objetivo 4 de `ImplementacionRest.md`. No se incluyen extras (Redux, TypeScript, WebSockets).
> **Estado de partida:** El diseño base (tokens CSS, dark theme, componentes UI, layout responsivo) ya está implementado. Este plan cubre las brechas de UX y los endpoints backend que aún no están expuestos en la interfaz.

---

## 1. Requisito formal

Del documento `ImplementacionRest.md`:

> **4. Diseño de la aplicación**
> - Realización de un diseño atractivo **coherente con el propósito del proyecto**.

Del documento `ContextoProyecto.md` (requisito 13):

> La interfaz debe ser **accesible y responsiva**, adaptándose tanto a escritorio como a dispositivos móviles.

---

## 2. Diagnóstico — Endpoints backend sin exponer en la UI

Los siguientes endpoints existen en el backend y tienen datos reales, pero la interfaz actual no los consume ni muestra su información al usuario:

| Endpoint | Disponible en | Problema actual |
|----------|--------------|-----------------|
| `GET /api/messages/unread/count` | `messagesApi.getUnreadCount` | No se muestra en ninguna parte de la UI |
| `GET /api/notifications/my/unread/count` | `notificationsApi.getUnreadCount` | No se muestra en ninguna parte de la UI |
| `GET /api/recommendations/my/unread/count` | `recommendationsApi.getMyUnreadCount` | No se muestra en ninguna parte de la UI |
| `GET /api/notifications/my/unread` | `notificationsApi.getMyUnread` | La página filtra client-side en lugar de usar este endpoint |
| `GET /api/recommendations/my/unread` | `recommendationsApi.getMyUnreadRecommendations` | No existe vista de recomendaciones para estudiantes |
| `GET /api/progress/my/range?from=&to=` | `progressApi.getMyRange` (añadido en Fase 1) | No hay selector de rango de fechas en la página de progreso |
| `GET /api/sessions/user/{id}/range` | No expuesto | No hay filtro por rango en vistas de entrenador |
| `POST /api/messages` (nuevo mensaje) | `messagesApi.sendMessage` | La página de mensajes solo permite responder — no hay botón "Nuevo mensaje" |
| `GET /api/exercises/predefined` | `exercisesApi.getPredefined` | No hay filtro o sección "Predefinidos" en el catálogo |
| `GET /api/auth/me` | `authApi.getMe` | Solo se usa para validar token; no se usa para refrescar datos del usuario |

**Dato clave:** La página `/home` no hace **ninguna llamada a la API** — muestra solo el nombre del usuario y links estáticos, sin estadísticas reales como sesiones, progreso o notificaciones pendientes.

---

## 3. Diagnóstico — Brechas de UX por página

### Alta prioridad (funcionalidad crítica ausente)

| Página | Brecha | Impacto |
|--------|--------|---------|
| **Navbar** | No muestra badges de no leídos en Mensajes / Notificaciones | Usuario no sabe que tiene mensajes o alertas sin atender |
| **Home** | Cero datos reales — solo links estáticos | Página principal sin valor informativo |
| **Mensajes** | No hay botón "Nuevo mensaje" — solo se puede responder | No se puede iniciar conversación |
| **Progreso** | No hay filtro de rango de fechas | No se puede analizar períodos específicos |
| **Sesiones (detalle)** | Los ejercicios muestran IDs en lugar de nombres | Datos ilegibles para el usuario |
| **Login / Registro** | Las contraseñas no tienen toggle de visibilidad | Mala UX en formularios clave |

### Media prioridad (mejoras de UX significativas)

| Página | Brecha | Impacto |
|--------|--------|---------|
| **Notificaciones** | Los timestamps son fechas absolutas (`12/05/2025 14:32`) — debería ser relativo (`hace 2 horas`) | Contexto temporal difícil de leer |
| **Notificaciones** | Clic en notificación no lleva a la fuente (ej: el evento relacionado) | Notificaciones sin acción útil |
| **Home** | No muestra recomendaciones pendientes para el estudiante | Funcionalidad clave invisible |
| **Admin Dashboard** | No muestra estadísticas del sistema (total usuarios, roles, espacios) | Panel admin sin información de un vistazo |
| **Trainer Dashboard** | Muestra solo links — sin conteo de usuarios asignados ni actividad reciente | Panel sin valor informativo |
| **Mensajes** | El pane de conversación muestra solo 1 mensaje — no el hilo completo | Pérdida de contexto en conversaciones |

### Baja prioridad (polish)

| Página | Brecha |
|--------|--------|
| Todas | No hay timestamps relativos ("hace 2 horas", "ayer") |
| Ejercicios | No hay sección visible de ejercicios predefinidos |
| Reportes | El botón "Generar" no tiene feedback de qué período se está generando |
| Espacios (público) | No hay página pública de espacios para usuarios no admin |
| Progreso | El gráfico de esfuerzo no muestra el historial por sesión |

---

## 4. Diseño del sistema actual (lo que está bien)

Antes de las mejoras, conviene documentar lo que **ya funciona y no debe modificarse**:

- ✅ Dark theme con tokens CSS (`--bg`, `--accent`, `--border`, etc.)
- ✅ Tipografía: Syne (headings) + DM Sans (body)
- ✅ Sistema de colores semántico (verde=éxito, rojo=peligro, cyan=info, purple=admin)
- ✅ Componentes reutilizables: `Badge`, `Alert`, `Button`, `Card`, `Avatar`, `Modal`, `Spinner`, `StatCard`, `EmptyState`, `FilterTabs`, `SearchBar`, `Toggle`, `FormField`
- ✅ Layout Navbar + main con rutas protegidas por rol
- ✅ CSS charts (barras) en página de progreso
- ✅ Diseño responsivo básico con CSS grid (`grid-2`, `grid-3`, `grid-auto`)

---

## 5. Plan de mejoras — Checklist de implementación

> Ejecutar en orden de prioridad. Marcar al completar cada ítem.

---

### BLOQUE A — Navbar con badges de no leídos

**Objetivo:** Mostrar el conteo de mensajes y notificaciones sin leer directamente en la barra de navegación, usando los endpoints `GET /api/messages/unread/count` y `GET /api/notifications/my/unread/count`.

**Diseño:** Cada link afectado mostrará un pequeño badge circular rojo con el número. Si el count es 0, no se muestra el badge. El badge desaparece cuando el usuario visita la página correspondiente.

**Archivo a modificar:** `src/components/layout/Navbar.jsx`

- [ ] **A.1** Crear hook `useUnreadCounts` en `src/hooks/useUnreadCounts.js` que llame en paralelo a `messagesApi.getUnreadCount()` y `notificationsApi.getUnreadCount()`. Refetch cada 60 segundos con `setInterval`. Retornar `{ msgCount, notifCount }`.
  ```js
  // Patrón:
  useEffect(() => {
    const fetch = () => Promise.all([...]).then(([m, n]) => { setMsg(m); setNotif(n) })
    fetch()
    const id = setInterval(fetch, 60_000)
    return () => clearInterval(id)
  }, [])
  ```
- [ ] **A.2** Importar `useUnreadCounts` en `Navbar.jsx` y añadir el badge sobre los links de Mensajes y Notificaciones:
  ```jsx
  // Estructura del badge:
  <span style={{ position: 'relative' }}>
    Mensajes
    {msgCount > 0 && <span className="nav-badge">{msgCount > 9 ? '9+' : msgCount}</span>}
  </span>
  ```
- [ ] **A.3** Añadir clase `.nav-badge` al CSS (`src/styles/components.css`):
  ```css
  .nav-badge {
    position: absolute;
    top: -6px;
    right: -10px;
    background: var(--danger);
    color: #fff;
    font-size: 0.65rem;
    font-weight: 700;
    min-width: 16px;
    height: 16px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 3px;
    line-height: 1;
  }
  ```
- [ ] **A.4** Verificar que el badge desaparece al marcar todo como leído desde la página de Notificaciones (el hook hace refetch automático en el siguiente intervalo, pero se puede añadir un evento de invalidación manual).

---

### BLOQUE B — Home page con estadísticas reales

**Objetivo:** Transformar `/home` de una página estática de links a un dashboard informativo que muestre datos reales del usuario: sesiones recientes, progreso de la semana, notificaciones pendientes y recomendaciones sin leer.

**Endpoints a usar:**
- `GET /api/progress/my/stats` → total sesiones, ejercicios completados, esfuerzo promedio
- `GET /api/notifications/my/unread/count` → conteo de alertas pendientes
- `GET /api/recommendations/my/unread/count` → recomendaciones sin leer (para STUDENT/EMPLOYEE)
- `GET /api/sessions/my/recent?limit=3` → últimas 3 sesiones (para el resumen)

**Archivo a modificar:** `src/pages/home/HomePage.jsx`

- [ ] **B.1** Añadir sección "Resumen de actividad" con `StatCard` usando datos de `getMyStats()` y `getMySessionStats()`:
  - Total de sesiones (icono 🏃)
  - Ejercicios completados (icono 💪)
  - Esfuerzo promedio (icono ⚡)
- [ ] **B.2** Añadir banner condicional de recomendaciones pendientes (solo para roles `STUDENT`, `EMPLOYEE`):
  ```jsx
  // Si hay recomendaciones sin leer → mostrar banner accent con link a /recommendations
  {recCount > 0 && (
    <div className="alert alert-info">
      💡 Tienes {recCount} recomendación(es) nueva(s) de tu entrenador.
      <Link to="/recommendations"> Ver →</Link>
    </div>
  )}
  ```
- [ ] **B.3** Añadir sección "Últimas sesiones" mostrando las 3 sesiones más recientes con fecha, rutina y duración.
- [ ] **B.4** Mantener el grid de módulos existente pero reordenar por frecuencia de uso: Progreso y Sesiones primero para usuarios normales.

---

### BLOQUE C — Recomendaciones para estudiantes

**Objetivo:** Los estudiantes actualmente no tienen página para ver sus recomendaciones. El endpoint `GET /api/recommendations/my` existe y es accesible para todos los autenticados.

**Archivo nuevo:** `src/pages/recommendations/RecommendationsPage.jsx`
**Ruta a añadir:** `/recommendations` (authenticated, all roles)

- [ ] **C.1** Crear `src/pages/recommendations/RecommendationsPage.jsx` que liste las recomendaciones del usuario logueado usando `getMyRecommendations()`. Mostrar:
  - Título de la recomendación
  - Tipo (badge de color)
  - Contenido completo
  - Fecha y fecha de validez
  - Indicador de leído/no leído
  - Botón para marcar como leída individualmente
- [ ] **C.2** Añadir la ruta `/recommendations` en `AppRouter.jsx` dentro del bloque de rutas autenticadas.
- [ ] **C.3** Añadir el módulo "Recomendaciones" al `ALL_MODULES` en `HomePage.jsx` con roles `[]` (todos los autenticados).
- [ ] **C.4** Añadir "Recomendaciones" a `NAV_ITEMS` en `Navbar.jsx` (visible para todos).

---

### BLOQUE D — Mensajes: componer nuevo mensaje

**Objetivo:** La página de Mensajes solo permite responder. Añadir botón "Nuevo mensaje" que abra un modal con selector de destinatario y campo de contenido, usando `POST /api/messages`.

**Archivo a modificar:** `src/pages/messages/MessagesPage.jsx`

- [ ] **D.1** Añadir estado `showCompose` y botón "+ Nuevo Mensaje" en el header de la página.
- [ ] **D.2** Añadir modal de composición con:
  - Selector de destinatario: lista de usuarios (`GET /api/users/active`) con búsqueda por nombre
  - Campo de contenido (textarea)
  - Botones Enviar / Cancelar
  - Llama `messagesApi.sendMessage({ receiverId, content })` al enviar
- [ ] **D.3** Tras enviar exitosamente: cerrar modal, cambiar a tab "Enviados" y hacer refetch.

**Nota sobre el payload:** El backend espera `MessageCreateDto { receiverId: Long, messageContent: String }`. Verificar campo exacto contra el DTO antes de implementar.

---

### BLOQUE E — Progreso: filtro por rango de fechas

**Objetivo:** Permitir al usuario filtrar su historial de progreso por rango de fechas usando el endpoint `GET /api/progress/my/range?from=YYYY-MM-DD&to=YYYY-MM-DD`.

**Archivo a modificar:** `src/pages/progress/ProgressPage.jsx`

- [ ] **E.1** Añadir estado `dateRange = { from: '', to: '' }` y dos inputs `type="date"` en la cabecera de la sección "Registro reciente".
- [ ] **E.2** Cuando ambas fechas estén seleccionadas, usar `progressApi.getMyRange(from, to)` en lugar de `getMyProgress()`. Cuando estén vacías, usar el comportamiento actual.
- [ ] **E.3** Añadir botón "Limpiar filtro" para volver a la vista sin filtro.
- [ ] **E.4** Mostrar etiqueta informativa: "Mostrando registros del {from} al {to}" cuando el filtro esté activo.

**Nota:** La función `getMyRange` debe verificarse contra el backend — el endpoint es `GET /api/progress/my/range` con parámetros query `from` y `to`.

---

### BLOQUE F — Sesión detalle: nombres de ejercicio

**Objetivo:** La página de detalle de sesión muestra IDs de ejercicio en lugar de nombres. Corregir mostrando el nombre correcto.

**Archivo a modificar:** `src/pages/sessions/SessionDetailPage.jsx`

- [ ] **F.1** Leer el archivo actual para entender cómo se obtienen los registros de progreso de la sesión.
- [ ] **F.2** Los registros de progreso incluyen `exerciseName` o `exerciseId`. Si `exerciseName` está presente en el DTO de respuesta, usarlo directamente. Si solo está `exerciseId`, hacer un fetch de ejercicios y crear un mapa `id → name`.
- [ ] **F.3** Mostrar el nombre del ejercicio en la tabla. Patrón: `p.exerciseName ?? exerciseMap[p.exerciseId] ?? \`Ejercicio #${p.exerciseId}\``.

---

### BLOQUE G — Toggle de visibilidad de contraseña

**Objetivo:** Añadir botón de ojo (👁/🙈) en los campos de contraseña de Login y Registro para alternar entre texto visible y oculto.

**Archivos a modificar:** `src/pages/auth/LoginPage.jsx`, `src/pages/auth/RegisterPage.jsx`

- [ ] **G.1** Crear componente `PasswordInput` en `src/components/forms/PasswordInput.jsx` que envuelva un input `type="password"` con un botón de toggle al lado derecho:
  ```jsx
  // Props: name, value, onChange, placeholder, required
  // Estado interno: showPassword (bool)
  // Toggle cambia type entre "password" y "text"
  ```
- [ ] **G.2** Reemplazar los inputs de contraseña en `LoginPage.jsx` con `<PasswordInput />`.
- [ ] **G.3** Reemplazar los dos inputs de contraseña en `RegisterPage.jsx` con `<PasswordInput />`.
- [ ] **G.4** Añadir `PropTypes` al nuevo componente.

---

### BLOQUE H — Timestamps relativos

**Objetivo:** En toda la app, reemplazar las fechas absolutas (`12/05/2025 14:32:00`) por timestamps relativos contextuales (`hace 2 horas`, `ayer`, `hace 3 días`). Para fechas con más de 7 días de antigüedad, mostrar la fecha absoluta corta.

**Archivo nuevo:** `src/utils/formatDate.js`

- [ ] **H.1** Crear `src/utils/formatDate.js` con función `timeAgo(dateStr)`:
  ```js
  export function timeAgo(dateStr) {
    if (!dateStr) return '—'
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60_000)
    if (mins < 1) return 'ahora mismo'
    if (mins < 60) return `hace ${mins} min`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `hace ${hrs} h`
    const days = Math.floor(hrs / 24)
    if (days === 1) return 'ayer'
    if (days < 7) return `hace ${days} días`
    return new Date(dateStr).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  ```
- [ ] **H.2** Usar `timeAgo()` en `NotificationsPage.jsx` para los timestamps de notificaciones.
- [ ] **H.3** Usar `timeAgo()` en `MessagesPage.jsx` para las fechas de mensajes en la lista y en el detalle.
- [ ] **H.4** Usar `timeAgo()` en `RecommendationsPage.jsx` (nuevo).
- [ ] **H.5** Usar `timeAgo()` en `SessionListPage.jsx` para la columna de fecha de sesión.

---

### BLOQUE I — Admin Dashboard con estadísticas reales

**Objetivo:** Transformar `/admin` de una pantalla estática de links a un dashboard con estadísticas del sistema.

**Endpoints a usar:**
- `GET /api/users/active` → contar usuarios activos
- `GET /api/roles` → contar roles activos
- `GET /api/spaces` → contar espacios
- `GET /api/assignments` → contar asignaciones activas

**Archivo a modificar:** `src/pages/admin/AdminDashboardPage.jsx`

- [ ] **I.1** Añadir 4 `StatCard` en un `grid-4` con: Total usuarios activos, Roles configurados, Espacios, Asignaciones activas.
- [ ] **I.2** Mantener el grid de módulos de navegación existente debajo de las stats.

---

### BLOQUE J — Trainer Dashboard con información real

**Objetivo:** Transformar el panel de entrenador en una vista informativa con sus usuarios asignados y acciones rápidas.

**Endpoints a usar:**
- `GET /api/assignments/trainer/{trainerId}` → usuarios asignados al entrenador
- `GET /api/recommendations/my` → recomendaciones enviadas (últimas 5)

**Archivo a modificar:** `src/pages/trainer/TrainerDashboardPage.jsx`

- [ ] **J.1** Leer el archivo actual para entender qué renderiza hoy.
- [ ] **J.2** Añadir `StatCard` con conteo de usuarios asignados activos.
- [ ] **J.3** Añadir lista de los 5 usuarios asignados más recientes con link a su detalle.
- [ ] **J.4** Añadir sección "Recomendaciones recientes" con las últimas 3 enviadas.

---

### BLOQUE K — Espacios: página pública

**Objetivo:** Los espacios del campus (`GET /api/spaces`, endpoint público) no tienen página accesible para usuarios normales. Actualmente solo existe en `/admin/spaces`.

**Archivo nuevo:** `src/pages/spaces/SpacesPage.jsx`
**Ruta a añadir:** `/spaces` (authenticated, all roles)

- [ ] **K.1** Crear `src/pages/spaces/SpacesPage.jsx` que liste los espacios con:
  - Grid de tarjetas con nombre, tipo (badge), ubicación, capacidad, horario de apertura/cierre
  - Filtro por tipo (GYM, POOL, COURT, FIELD, STUDIO, OTHER) usando `FilterTabs`
  - Estado vacío si no hay espacios
- [ ] **K.2** Añadir ruta `/spaces` en `AppRouter.jsx`.
- [ ] **K.3** Añadir módulo "Espacios" en `HomePage.jsx` con roles `[]` (todos los autenticados).
- [ ] **K.4** Añadir "Espacios" a `NAV_ITEMS` en `Navbar.jsx`.

---

### BLOQUE L — Responsividad móvil

**Objetivo:** Verificar y corregir el comportamiento en pantallas pequeñas (< 768px) para cumplir el requisito de diseño responsivo.

**Archivo a modificar:** `src/styles/base.css` y `src/styles/components.css`

- [ ] **L.1** Auditar qué breakpoints existen en el CSS actual.
- [ ] **L.2** Asegurarse que el Navbar colapsa a menú hamburguesa en mobile. Si no hay lógica de hamburguesa, añadir estado `menuOpen` en `Navbar.jsx` y clase CSS `nav-mobile-open`.
  ```css
  @media (max-width: 768px) {
    .nav-links { display: none; }
    .nav-links.open { display: flex; flex-direction: column; ... }
    .nav-hamburger { display: flex; }
  }
  ```
- [ ] **L.3** Verificar que los grids `grid-2`, `grid-3`, `grid-auto` colapsan a 1 columna en mobile:
  ```css
  @media (max-width: 640px) {
    .grid-2, .grid-3, .grid-auto { grid-template-columns: 1fr; }
  }
  ```
- [ ] **L.4** Verificar que las tablas (`table-wrapper`) tienen `overflow-x: auto` para scroll horizontal en mobile.
- [ ] **L.5** Verificar que el layout de Mensajes (2 columnas: lista + detalle) colapsa a 1 columna en mobile, mostrando primero la lista y el detalle solo cuando se selecciona un mensaje.

---

## 6. Orden de ejecución recomendado

| Orden | Bloque | Complejidad | Impacto visual |
|-------|--------|-------------|----------------|
| 1 | **A** — Navbar badges | Baja | Alto |
| 2 | **G** — Toggle contraseña | Baja | Medio |
| 3 | **H** — Timestamps relativos | Baja | Medio |
| 4 | **F** — Nombres ejercicio en sesión | Baja | Alto |
| 5 | **B** — Home con stats reales | Media | Alto |
| 6 | **C** — Recomendaciones para estudiantes | Media | Alto |
| 7 | **D** — Nuevo mensaje (compose) | Media | Medio |
| 8 | **E** — Filtro fechas en progreso | Media | Medio |
| 9 | **I** — Admin dashboard stats | Baja | Medio |
| 10 | **J** — Trainer dashboard | Baja | Medio |
| 11 | **K** — Página de espacios pública | Baja | Medio |
| 12 | **L** — Responsividad móvil | Media | Alto |

---

## 7. Criterios de aceptación

| Criterio | Cómo verificar |
|----------|---------------|
| Navbar muestra badges de no leídos | Enviar mensaje desde otra cuenta → badge aparece en Mensajes |
| Home muestra estadísticas reales | Crear una sesión → contador de sesiones se actualiza en Home |
| Existe página de Recomendaciones | Navegar a `/recommendations` como student → ver lista |
| Se puede enviar mensaje nuevo (no solo responder) | Botón "+ Nuevo Mensaje" abre modal con selector de destinatario |
| Filtro de rango en Progreso funciona | Seleccionar fechas → tabla filtra registros |
| Sesión detalle muestra nombres de ejercicio | Navegar a `/sessions/{id}` → nombres visibles, no IDs |
| Toggle de contraseña funciona | Clic en ojo → contraseña visible; clic nuevamente → oculta |
| Timestamps relativos en Notificaciones | Ver "hace 2 horas" en lugar de fecha completa |
| Admin dashboard tiene stats del sistema | Navegar a `/admin` como admin → ver stat cards |
| Página `/spaces` accesible para todos | Login como student → navegar a `/spaces` |
| Layout responsivo en mobile | Reducir ventana a 375px → navbar colapsa, grids a 1 columna |
| `npm run lint` pasa | 0 errores — nuevos componentes con PropTypes |
| `npm run build` pasa | Build de producción sin errores |

---

## 8. Archivos a crear / modificar

### Archivos nuevos
| Archivo | Descripción |
|---------|-------------|
| `src/hooks/useUnreadCounts.js` | Hook para polling de mensajes y notificaciones sin leer |
| `src/utils/formatDate.js` | Función `timeAgo()` para timestamps relativos |
| `src/components/forms/PasswordInput.jsx` | Input de contraseña con toggle de visibilidad |
| `src/pages/recommendations/RecommendationsPage.jsx` | Vista de recomendaciones para el usuario logueado |
| `src/pages/spaces/SpacesPage.jsx` | Vista pública de espacios del campus |

### Archivos a modificar
| Archivo | Cambio |
|---------|--------|
| `src/components/layout/Navbar.jsx` | Badges de no leídos + responsividad mobile |
| `src/pages/home/HomePage.jsx` | Stats reales + banner de recomendaciones + últimas sesiones |
| `src/pages/messages/MessagesPage.jsx` | Botón componer + mejora del hilo de conversación |
| `src/pages/progress/ProgressPage.jsx` | Filtro por rango de fechas |
| `src/pages/sessions/SessionDetailPage.jsx` | Nombres de ejercicio en lugar de IDs |
| `src/pages/notifications/NotificationsPage.jsx` | Timestamps relativos |
| `src/pages/admin/AdminDashboardPage.jsx` | Stats del sistema |
| `src/pages/trainer/TrainerDashboardPage.jsx` | Usuarios asignados + recomendaciones recientes |
| `src/pages/auth/LoginPage.jsx` | PasswordInput con toggle |
| `src/pages/auth/RegisterPage.jsx` | PasswordInput con toggle |
| `src/router/AppRouter.jsx` | Rutas `/recommendations` y `/spaces` |
| `src/styles/base.css` | Breakpoints mobile |
| `src/styles/components.css` | `.nav-badge`, responsividad |

---

## 9. Referencias

- `ImplementacionRest.md` — Objetivo 4
- `ContextoProyecto.md` — Requisito 13 (responsividad)
- Backend: `MessageRestController`, `NotificationRestController`, `ProgressRestController`, `RecommendationRestController`, `SpaceRestController`
- `iaSpecs/objetivo-3-servicios-autenticacion.md` — Mapa de endpoints implementados
