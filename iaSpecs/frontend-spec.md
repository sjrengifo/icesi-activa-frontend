# Frontend Spec — Icesi Activa React SPA

## Stack
- **Framework:** Vite + React 18 (JavaScript, sin TypeScript)
- **Routing:** react-router-dom v6
- **HTTP:** Axios con interceptors JWT
- **Calidad:** ESLint (flat config) + Husky (pre-commit lint, pre-push build)
- **Estilos:** CSS vanilla con custom properties (sin librería externa), replicando el design system del backend

---

## Sistema de Diseño

### Tokens CSS (`src/styles/base.css`)
```css
:root {
  --bg:        #0d0f14;
  --surface:   #161920;
  --card:      #1e2230;
  --border:    #2a2f3f;
  --accent:    #4ade80;
  --accent2:   #22d3ee;
  --accent3:   #a78bfa;
  --accent4:   #fb923c;
  --danger:    #f87171;
  --warn:      #fbbf24;
  --text:      #e8eaf0;
  --muted:     #6b7280;
  --radius:    12px;
  --radius-lg: 16px;
  --nav-h:     64px;
  --page-max:  1200px;
  --transition: 0.2s ease;
}
```

### Tipografía
- **Headings:** `Syne` (700, 800) — via Google Fonts
- **Body:** `DM Sans` (300, 400, 500) — via Google Fonts

### Paleta extendida
| Uso | Variable | Valor |
|-----|----------|-------|
| Fondo principal | `--bg` | `#0d0f14` |
| Superficies / nav | `--surface` | `#161920` |
| Cards | `--card` | `#1e2230` |
| Bordes | `--border` | `#2a2f3f` |
| Primario (verde) | `--accent` | `#4ade80` |
| Secundario (cyan) | `--accent2` | `#22d3ee` |
| Admin (purple) | `--accent3` | `#a78bfa` |
| Advertencia (naranja) | `--accent4` | `#fb923c` |
| Peligro (rojo) | `--danger` | `#f87171` |
| Alerta (amarillo) | `--warn` | `#fbbf24` |

---

## Estructura del Proyecto

```
icesi-activa-frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── api/
│   │   ├── axios.js              ← Instancia Axios + interceptors
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── exercises.js
│   │   ├── routines.js
│   │   ├── events.js
│   │   ├── progress.js
│   │   ├── sessions.js
│   │   ├── messages.js
│   │   ├── notifications.js
│   │   ├── recommendations.js
│   │   ├── reports.js
│   │   ├── spaces.js
│   │   ├── roles.js
│   │   ├── permissions.js
│   │   └── assignments.js
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── PageWrapper.jsx
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Avatar.jsx
│   │   │   ├── Alert.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Spinner.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── StatCard.jsx
│   │   └── forms/
│   │       ├── FormField.jsx
│   │       ├── SearchBar.jsx
│   │       ├── FilterTabs.jsx
│   │       └── Toggle.jsx
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── home/
│   │   │   └── HomePage.jsx
│   │   ├── exercises/
│   │   │   ├── ExerciseListPage.jsx
│   │   │   ├── ExerciseDetailPage.jsx
│   │   │   ├── ExerciseFormPage.jsx
│   │   │   └── ExerciseCard.jsx
│   │   ├── routines/
│   │   │   ├── RoutineListPage.jsx
│   │   │   ├── RoutineDetailPage.jsx
│   │   │   ├── RoutineFormPage.jsx
│   │   │   ├── RoutineCard.jsx
│   │   │   └── AddExerciseModal.jsx
│   │   ├── events/
│   │   │   ├── EventListPage.jsx
│   │   │   ├── EventDetailPage.jsx
│   │   │   ├── EventFormPage.jsx
│   │   │   └── EventCard.jsx
│   │   ├── progress/
│   │   │   └── ProgressPage.jsx
│   │   ├── sessions/
│   │   │   ├── SessionListPage.jsx
│   │   │   ├── SessionDetailPage.jsx
│   │   │   └── StartWorkoutPage.jsx
│   │   ├── messages/
│   │   │   └── MessagesPage.jsx
│   │   ├── notifications/
│   │   │   └── NotificationsPage.jsx
│   │   ├── reports/
│   │   │   └── ReportsPage.jsx
│   │   ├── admin/
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── AdminUsersPage.jsx
│   │   │   ├── AdminUserDetailPage.jsx
│   │   │   ├── AdminRolesPage.jsx
│   │   │   ├── AdminRoleDetailPage.jsx
│   │   │   ├── AdminPermissionsPage.jsx
│   │   │   ├── AdminSpacesPage.jsx
│   │   │   └── AdminAssignmentsPage.jsx
│   │   ├── trainer/
│   │   │   ├── TrainerDashboardPage.jsx
│   │   │   ├── TrainerAssignedUsersPage.jsx
│   │   │   ├── TrainerUserDetailPage.jsx
│   │   │   └── NewRecommendationPage.jsx
│   │   └── UnauthorizedPage.jsx
│   ├── router/
│   │   ├── AppRouter.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useFetch.js
│   ├── styles/
│   │   ├── base.css
│   │   └── components.css
│   ├── App.jsx
│   └── main.jsx
├── eslint.config.js
├── .husky/
│   ├── pre-commit
│   └── pre-push
└── vite.config.js
```

---

## Componentes Compartidos

### Layout

#### `Navbar`
- Sticky, 64px altura, `background: var(--surface)`
- Brand: "🏋️ Icesi Activa" en `var(--accent)`, fuente Syne 700
- Links de navegación filtrados por rol:
  - Todos: Ejercicios, Rutinas, Eventos, Progreso, Sesiones, Mensajes, Notificaciones, Reportes
  - TRAINER/ADMIN: + Entrenador
  - ADMIN: + Admin
- Área derecha: Avatar + nombre + botón Cerrar Sesión
- Mobile (<768px): links colapsados, menú hamburguesa

#### `PageWrapper`
Props: `title` (string), `actions` (node), `children`
- Padding: `2rem 1.5rem`
- Max-width: `var(--page-max)` centrado
- Sección superior: título h1 + `actions` alineados

### UI Primitives

#### `Button`
Props: `variant`, `size`, `onClick`, `disabled`, `fullWidth`, `type`, `children`

Variantes:
- `primary` → `background: var(--accent)`, text dark
- `secondary` → `background: var(--card)`, border `var(--border)`
- `danger` → `background: var(--danger)`
- `info` → `background: var(--accent2)`
- `orange` → `background: var(--accent4)`
- `purple` → `background: var(--accent3)`

Tamaños: `sm` (0.85rem padding), `md` (default), `lg` (1.1rem)

#### `Badge`
Props: `color`, `children`
- Colores: `green`, `red`, `blue`, `purple`, `yellow`, `orange`
- Estilo: `background: <color>20`, `color: <color>`, border-radius 20px, padding 2px 10px, font-size 0.75rem

#### `Card`
Props: `className`, `onClick`, `hover`, `children`
- `background: var(--card)`, border-radius `var(--radius)`, padding `1.75rem`
- Border: `1px solid var(--border)`
- Hover: border-color → `var(--accent)`, box-shadow leve

#### `Avatar`
Props: `name`, `size` (`sm`=32px, `md`=36px, `lg`=72px), `imageUrl`
- Sin imagen: círculo con gradiente `var(--accent) → var(--accent2)`, iniciales en blanco
- Con imagen: `<img>` circular

#### `Alert`
Props: `type` (`success`, `error`, `warn`, `info`), `onClose`, `children`
- Background: color al 8% opacidad, border al 30%

#### `Modal`
Props: `open`, `onClose`, `title`, `children`, `size`
- Overlay oscuro, card centrado, botón X para cerrar
- `useEffect` para cerrar con Escape

#### `Spinner`
Props: `size` (`sm`=20px, `md`=40px, `lg`=60px)
- CSS animation: borde verde rotando

#### `EmptyState`
Props: `icon`, `message`, `action` (node)
- Centrado, ícono grande, mensaje en `var(--muted)`, CTA opcional

#### `StatCard`
Props: `label`, `value`, `color`, `icon`
- Card compacta, número grande en `color`, label pequeño en muted

### Formularios

#### `FormField`
Props: `label`, `error`, `required`, `children`
- Label: uppercase 0.78rem muted
- Input va como children
- Error: texto rojo bajo el input

#### `SearchBar`
Props: `value`, `onChange`, `placeholder`
- Input dark con ícono lupa, `background: var(--card)`, border

#### `FilterTabs`
Props: `options` (array `{label, value}`), `active`, `onChange`
- Row de botones tab, activo con border-bottom `var(--accent)`

#### `Toggle`
Props: `label`, `checked`, `onChange`, `disabled`
- Switch de 44px ancho, color activo `var(--accent)`

---

## Páginas

### Auth

#### `LoginPage`
- Layout dos columnas (hero izquierda, formulario derecha)
- Hero: gradiente `var(--accent) → var(--accent2)`, logo grande, lista de features con íconos
- Formulario: email, password, botón "Iniciar Sesión", link a registro
- Error: `<Alert type="error">` bajo el formulario
- Loading: botón deshabilitado + spinner

#### `RegisterPage`
- Layout una columna, card centrado
- Campos: nombre, email, contraseña, confirmación contraseña, rol (select: STUDENT/EMPLOYEE)
- Validación client-side antes de enviar

### Home/Dashboard

#### `HomePage`
- Hero greeting: "¡Hola, [nombre]! 👋" + badge del rol + fecha
- Secciones de module cards por rol:
  - Admin: Usuarios, Roles, Permisos, Espacios, Asignaciones
  - Trainer: Usuarios asignados, Recomendaciones, Gestionar ejercicios, Gestionar eventos
  - Todos: Ejercicios, Rutinas, Eventos, Mi Progreso, Sesiones, Mensajes, Notificaciones, Reportes
- Cada module card: ícono emoji, título, descripción, color de acento, link a la página

### Ejercicios

#### `ExerciseListPage`
- `FilterTabs`: Todos / Cardio / Fuerza / Movilidad
- `SearchBar` (filtrado client-side por nombre)
- Grid `auto-fill minmax(280px, 1fr)` de `ExerciseCard`
- TRAINER/ADMIN: botón "Nuevo Ejercicio" en `PageWrapper actions`

#### `ExerciseCard`
Props: `exercise`, `onEdit`, `onDelete`, `canManage`
- Ícono de tipo (rojo=cardio, amarillo=fuerza, cyan=movilidad)
- Nombre (Syne 600), descripción truncada (2 líneas)
- Chips: tipo, dificultad, duración
- Acciones: Ver (siempre), Editar/Eliminar (solo si `canManage`)

#### `ExerciseDetailPage`
- Header: tipo ícono + nombre + badges (dificultad, tipo)
- Info grid: duración, creado por, tipo
- Descripción completa
- Botón "Ver Video" (si videoUrl existe)
- Botón back

#### `ExerciseFormPage`
Ruta: `/exercises/new` y `/exercises/:id/edit`
- Campos: nombre, tipo (select CARDIO/STRENGTH/MOBILITY), descripción, duración (number), dificultad (select LOW/MEDIUM/HIGH), videoUrl, imageUrl, isPredefined (ADMIN only toggle)
- Submit: POST o PUT según modo

### Rutinas

#### `RoutineListPage`
- Sección "Mis Rutinas": grid de `RoutineCard`
- Sección "Plantillas disponibles": grid con badge "PLANTILLA" y botón "Adoptar"
- Botón "Nueva Rutina"

#### `RoutineCard`
Props: `routine`, `onView`, `onEdit`, `onDelete`, `onAdopt`, `isTemplate`
- Nombre + badge plantilla (si aplica)
- Chips: frecuencia semanal, fechas, número de ejercicios
- Acciones según rol

#### `RoutineDetailPage`
- Header: nombre, descripción, chips (frecuencia, fechas, activa)
- Tabla de ejercicios: orden, nombre, series, reps, peso, descanso, día de la semana
- Botón "Agregar Ejercicio" → `AddExerciseModal`
- Botón "Iniciar Sesión" → `/routines/:id/session`

#### `RoutineFormPage`
- Campos: nombre, descripción, fechas (start, end), frecuencia semanal, isTemplate (TRAINER/ADMIN)

#### `AddExerciseModal`
- `SearchBar` para filtrar ejercicios
- Lista de ejercicios seleccionable
- Al seleccionar: campos inline para orden, series, reps, peso, descanso, día

### Eventos

#### `EventListPage`
- Banner "Mis Eventos" (chips de eventos en los que el user está inscrito)
- `FilterTabs`: Todos / Clase / Taller / Torneo / ...
- Grid de `EventCard`
- TRAINER/ADMIN: botón "Nuevo Evento"

#### `EventCard`
Props: `event`, `isRegistered`, `onRegister`, `onCancel`, `canManage`
- Área imagen (o color sólido si no hay imagen)
- Badge tipo evento, estado
- Fecha/hora, duración
- Barra de capacidad: `currentEnrolled / maxCapacity`
- Precio (gratis si 0)
- Botón Inscribirse / Cancelar inscripción

#### `EventDetailPage`
- Hero: imagen o gradiente cyan, título superpuesto
- Info grid: fecha, duración, espacio, capacidad, precio, creador
- Botón Inscribirse / Cancelar (con estado de carga)
- Contador de asistentes (TRAINER/ADMIN ven la lista completa)

#### `EventFormPage`
- Campos: nombre, descripción, tipo, fecha/hora, duración, capacidad, espacio (select), imageUrl, precio, requiresRegistration (toggle), estado

### Progreso & Sesiones

#### `ProgressPage`
- Stats cards: total sesiones, total ejercicios completados, esfuerzo promedio
- Gráfico semanal: barras CSS (sin librería externa) mostrando sesiones/semana
- Lista de progreso reciente: ejercicio, fecha, series/reps/peso, esfuerzo

#### `SessionListPage`
- Lista de sesiones recientes: fecha, rutina, duración
- Botón "Nueva Sesión"

#### `SessionDetailPage`
- Info sesión: fecha, rutina, start/end time
- Tabla de ejercicios completados con métricas

#### `StartWorkoutPage`
Ruta: `/routines/:id/session`
- Encabezado con nombre de rutina
- Lista de ejercicios de la rutina
- Por cada ejercicio: formulario inline (sets completados, reps, peso, esfuerzo, notas, completado toggle)
- Botón "Finalizar Sesión" (end session + guardar todos los progresses)

### Mensajes

#### `MessagesPage`
- Tabs: Recibidos / Enviados
- Lista de mensajes: avatar remitente, preview contenido, fecha, badge no leído
- Al clickear: panel de conversación con hilo de respuestas
- Input de respuesta al fondo

### Notificaciones

#### `NotificationsPage`
- Lista: ícono tipo, título, contenido, fecha, indicador leído/no leído
- Botón "Marcar todo como leído"
- Filtro: Todas / No leídas

### Reportes

#### `ReportsPage`
- Botón "Generar Reporte" → Modal con: tipo (select WEEKLY/MONTHLY/PROGRESS), rango de fechas
- Lista de reportes generados: título, tipo, rango, fecha generación, link descarga

### Admin

#### `AdminDashboardPage`
- Grid de tarjetas: Usuarios, Roles, Permisos, Espacios, Asignaciones — cada una con conteo y link

#### `AdminUsersPage`
- Tabla: avatar+nombre+email, roles (badges), estado (badge verde/rojo), fecha registro
- Acciones por fila: Ver, Activar/Desactivar, Gestionar roles
- Botón "Nuevo Usuario"

#### `AdminUserDetailPage`
- Info perfil + roles actuales
- Sección asignar/quitar roles
- Sección asignación de entrenador

#### `AdminRolesPage`
- Grid de cards de roles: nombre, descripción, chips de permisos
- Botón "Nuevo Rol"

#### `AdminRoleDetailPage`
- Info del rol + lista de permisos asignados
- Agregar/quitar permisos desde lista completa

#### `AdminPermissionsPage`
- Tabla: nombre, recurso, acción, descripción

#### `AdminSpacesPage`
- Tabla: nombre, tipo, ubicación, capacidad, horario
- CRUD completo

#### `AdminAssignmentsPage`
- Tabla: entrenador, usuario asignado, fecha, estado
- Botón "Nueva Asignación" (select entrenador + select usuario)
- Desactivar asignación

### Trainer

#### `TrainerDashboardPage`
- Stats: usuarios asignados, recomendaciones enviadas
- Lista de usuarios asignados (cards)
- Acceso rápido a crear recomendación

#### `TrainerAssignedUsersPage`
- Lista de usuarios asignados: avatar, nombre, email, fecha asignación

#### `TrainerUserDetailPage`
- Info del usuario asignado
- Stats de progreso (reutilizar componentes de ProgressPage)
- Lista de rutinas del usuario
- Lista de recomendaciones enviadas
- Botón "Nueva Recomendación"

#### `NewRecommendationPage`
- Campos: usuario (pre-cargado), título, tipo (select TIP/ROUTINE/EXERCISE/NUTRITION/REST), contenido (textarea), válido hasta (date)

---

## Capa de Servicios (`src/api/`)

### `axios.js`
```js
const api = axios.create({ baseURL: '/api' })

// Request: adjunta Bearer token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response: 401 → logout y redirect
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)
```

### Contratos de funciones por dominio
Cada función retorna `response.data`. Errores se propagan al caller.

**auth.js**
- `login(email, password)` → `POST /auth/login`
- `register(data)` → `POST /auth/register`
- `getMe()` → `GET /auth/me`

**exercises.js**
- `getExercises(type?)` → `GET /exercises?type=X`
- `getAllExercises()` → `GET /exercises/all`
- `getExerciseById(id)` → `GET /exercises/:id`
- `getPredefined()` → `GET /exercises/predefined`
- `createExercise(data)` → `POST /exercises`
- `updateExercise(id, data)` → `PUT /exercises/:id`
- `deleteExercise(id)` → `DELETE /exercises/:id`

**routines.js**
- `getMyRoutines()` → `GET /routines`
- `getAllRoutines()` → `GET /routines/all`
- `getTemplates()` → `GET /routines/templates`
- `getRoutineById(id)` → `GET /routines/:id`
- `getUserRoutines(userId)` → `GET /routines/user/:userId`
- `createRoutine(data)` → `POST /routines`
- `updateRoutine(id, data)` → `PUT /routines/:id`
- `deleteRoutine(id)` → `DELETE /routines/:id`
- `getRoutineDetails(id)` → `GET /routines/:id/details`
- `addExerciseToRoutine(id, data)` → `POST /routines/:id/exercises`
- `removeExerciseFromRoutine(routineId, detailId)` → `DELETE /routines/:routineId/exercises/:detailId`
- `adoptTemplate(templateId)` → `POST /routines/:templateId/adopt`

**events.js**
- `getEvents(type?)` → `GET /events`
- `getAllEvents()` → `GET /events/all`
- `getMyEvents()` → `GET /events/my`
- `getEventById(id)` → `GET /events/:id`
- `createEvent(data)` → `POST /events`
- `updateEvent(id, data)` → `PUT /events/:id`
- `deleteEvent(id)` → `DELETE /events/:id`
- `registerForEvent(id)` → `POST /events/:id/register`
- `cancelRegistration(id)` → `DELETE /events/:id/register`
- `getEventRegistrations(id)` → `GET /events/:id/registrations`

**progress.js**
- `getMyProgress()` → `GET /progress/my`
- `getMyStats()` → `GET /progress/my/stats`
- `getMyWeekly()` → `GET /progress/my/weekly`
- `getUserProgress(userId)` → `GET /progress/user/:userId`
- `getUserStats(userId)` → `GET /progress/user/:userId/stats`
- `getUserWeekly(userId)` → `GET /progress/user/:userId/weekly`
- `getSessionProgress(sessionId)` → `GET /progress/session/:sessionId`
- `createProgress(data)` → `POST /progress`
- `updateProgress(id, data)` → `PUT /progress/:id`

**sessions.js**
- `getMySessions()` → `GET /sessions/my`
- `getMyRecentSessions()` → `GET /sessions/my/recent`
- `getMySessionStats()` → `GET /sessions/my/stats`
- `getUserSessions(userId)` → `GET /sessions/user/:userId`
- `getSessionById(id)` → `GET /sessions/:id`
- `startSession(data)` → `POST /sessions/start`
- `endSession(id)` → `POST /sessions/:id/end`

**messages.js**
- `getInbox()` → `GET /messages/inbox`
- `getSent()` → `GET /messages/sent`
- `getConversation(otherUserId)` → `GET /messages/conversation/:otherUserId`
- `getUnreadCount()` → `GET /messages/unread/count`
- `sendMessage(data)` → `POST /messages`
- `replyToMessage(id, content)` → `POST /messages/:id/reply`
- `markMessageRead(id)` → `POST /messages/:id/read`

**notifications.js**
- `getMyNotifications()` → `GET /notifications/my`
- `getMyUnread()` → `GET /notifications/my/unread`
- `getUnreadCount()` → `GET /notifications/my/unread/count`
- `markRead(id)` → `POST /notifications/:id/read`
- `markAllRead()` → `POST /notifications/my/read-all`
- `createNotification(data)` → `POST /notifications`
- `broadcast(data)` → `POST /notifications/broadcast`

**recommendations.js**
- `getMyRecommendations()` → `GET /recommendations/my`
- `getUserRecommendations(userId)` → `GET /recommendations/user/:userId`
- `createRecommendation(data)` → `POST /recommendations`
- `markRecommendationRead(id)` → `POST /recommendations/:id/read`

**reports.js**
- `getMyReports()` → `GET /reports/my`
- `getUserReports(userId)` → `GET /reports/user/:userId`
- `generateReport(data)` → `POST /reports/generate`

**spaces.js** / **roles.js** / **permissions.js** / **assignments.js** / **users.js**
- CRUD estándar según endpoints documentados en el CLAUDE.md

---

## Auth Context (`src/context/AuthContext.jsx`)

```js
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const login = async (email, password) => {
    const data = await authApi.login(email, password)
    // data: { token, id, email, name, roles }
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data))
    setToken(data.token)
    setUser(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}
```

### `useAuth.js`
```js
export const useAuth = () => useContext(AuthContext)
```

### `useFetch.js`
```js
export function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    fetchFn()
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false))
  }, deps)

  return { data, loading, error, setData }
}
```

---

## Router (`src/router/`)

### `ProtectedRoute.jsx`
Props: `allowedRoles` (array de strings como `['ROLE_ADMIN']`, opcional)
- Sin token → `<Navigate to="/login" />`
- Con token pero rol no permitido → `<Navigate to="/unauthorized" />`
- Autorizado → `<Outlet />`

### `AppRouter.jsx`
Usar `createBrowserRouter` + `RouterProvider` de react-router-dom v6.

```
Rutas públicas:
  /login          → LoginPage
  /register       → RegisterPage
  /unauthorized   → UnauthorizedPage

Rutas protegidas (Outlet con Navbar):
  /               → redirect a /home
  /home           → HomePage
  /exercises      → ExerciseListPage
  /exercises/new  → ExerciseFormPage  [TRAINER, ADMIN]
  /exercises/:id  → ExerciseDetailPage
  /exercises/:id/edit → ExerciseFormPage [TRAINER, ADMIN]
  /routines       → RoutineListPage
  /routines/templates → RoutineListPage (con filtro templates)
  /routines/new   → RoutineFormPage
  /routines/:id   → RoutineDetailPage
  /routines/:id/edit → RoutineFormPage
  /routines/:id/session → StartWorkoutPage
  /events         → EventListPage
  /events/new     → EventFormPage [TRAINER, ADMIN]
  /events/:id     → EventDetailPage
  /events/:id/edit → EventFormPage [TRAINER, ADMIN]
  /progress       → ProgressPage
  /sessions       → SessionListPage
  /sessions/:id   → SessionDetailPage
  /messages       → MessagesPage
  /notifications  → NotificationsPage
  /reports        → ReportsPage
  /trainer        → TrainerDashboardPage [TRAINER, ADMIN]
  /trainer/users  → TrainerAssignedUsersPage [TRAINER, ADMIN]
  /trainer/users/:id → TrainerUserDetailPage [TRAINER, ADMIN]
  /trainer/recommendations/new → NewRecommendationPage [TRAINER, ADMIN]
  /admin          → AdminDashboardPage [ADMIN]
  /admin/users    → AdminUsersPage [ADMIN]
  /admin/users/:id → AdminUserDetailPage [ADMIN]
  /admin/roles    → AdminRolesPage [ADMIN]
  /admin/roles/:id → AdminRoleDetailPage [ADMIN]
  /admin/permissions → AdminPermissionsPage [ADMIN]
  /admin/spaces   → AdminSpacesPage [ADMIN]
  /admin/assignments → AdminAssignmentsPage [ADMIN]
```

---

## Calidad de Código

### ESLint (`eslint.config.js`)
```js
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import react from 'eslint-plugin-react'

export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    plugins: { react, 'react-hooks': reactHooks },
    rules: {
      'no-unused-vars': 'error',
      'no-console': 'warn',
      'react/prop-types': 'warn',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react/jsx-no-duplicate-props': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'react/self-closing-comp': 'warn',
      'react/jsx-curly-brace-presence': ['warn', 'never'],
    }
  }
]
```

### Husky
`.husky/pre-commit`:
```sh
#!/bin/sh
npm run lint
```

`.husky/pre-push`:
```sh
#!/bin/sh
npm run build
```

---

## Vite Config

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
```

---

## Notas de Implementación

1. **Roles en el JWT:** El backend devuelve roles con prefijo `ROLE_` (ej: `ROLE_ADMIN`). El helper `hasRole` debe chequear con ese prefijo.
2. **Filtrado client-side:** SearchBar y FilterTabs filtran sobre el array ya cargado en memoria — no hacer peticiones adicionales.
3. **Paginación:** No requerida — el backend devuelve listas completas.
4. **Fechas:** Mostrar con `toLocaleDateString('es-CO')` para coherencia regional.
5. **Estados de carga:** Todo fetch debe mostrar `<Spinner>` y manejar el error con `<Alert type="error">`.
6. **Confirmación de borrado:** Usar `Modal` de confirmación antes de DELETE.
7. **Imágenes:** Si `imageUrl` es null mostrar placeholder con color y emoji del tipo de contenido.
