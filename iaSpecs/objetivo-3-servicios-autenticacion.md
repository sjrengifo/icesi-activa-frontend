# Objetivo 3 — Integración de servicios y autenticación

> **Scope:** Cubre exclusivamente el Objetivo 3 de `ImplementacionRest.md`. Los extras (Redux, TypeScript, WebSockets) están fuera de alcance.

---

## 1. Requisito formal

Del documento `ImplementacionRest.md`:

> **3. Integración de servicios y autenticación**
> - Uso de la librería **Axios** o fetch para el llamado al API desarrollado previamente.
> - **Gestión del token JWT** en el llamado a servicios.
> - Restricción por páginas según el Rol por medio de un **componente Wrapper**.

---

## 2. Arquitectura backend (referencia)

El backend Spring Boot corre en `http://localhost:8080`. Todos los endpoints REST están bajo `/api/**` y son proxeados por Vite en desarrollo (`/api` → `localhost:8080/api`).

### 2.1 JWT — campos del token

El `JwtUtils.generateToken()` del backend embebe los siguientes claims:

| Claim | Tipo | Uso en frontend |
|-------|------|----------------|
| `sub` | String (email) | Identidad del usuario |
| `id` | Long | ID del usuario en BD |
| `name` | String | Nombre para mostrar |
| `roles` | `List<String>` | Control de acceso (`ROLE_ADMIN`, `ROLE_TRAINER`, ...) |
| `permissions` | `List<String>` | Permisos granulares |
| `iat` / `exp` | Date | Emisión / expiración (24 h por defecto) |

La respuesta de `/api/auth/login` devuelve un objeto con estos mismos campos + `token`. El frontend almacena ese objeto completo en `localStorage` como `user`.

### 2.2 Endpoints públicos (sin JWT)

```
POST /api/auth/login
POST /api/auth/register
GET  /api/exercises            (catálogo público)
GET  /api/exercises/{id}
GET  /api/exercises/predefined
GET  /api/events               (eventos próximos)
GET  /api/events/{id}
GET  /api/spaces               (espacios)
GET  /api/spaces/{id}
```

### 2.3 Mapa de roles por módulo

| Módulo | PUBLIC | ALL AUTH | TRAINER+ | ADMIN |
|--------|--------|----------|----------|-------|
| Auth (login/register) | ✅ | — | — | — |
| Exercises (GET) | ✅ | — | — | — |
| Exercises (POST/PUT/DELETE) | — | — | ✅ | ✅ |
| Routines | — | ✅ | — | — |
| Sessions | — | ✅ | — | — |
| Progress | — | ✅ | — | — |
| Events (GET) | ✅ | — | — | — |
| Events (POST/PUT/DELETE) | — | — | ✅ | ✅ |
| Messages | — | ✅ | — | — |
| Notifications | — | ✅ | — | — |
| Reports | — | ✅ | — | — |
| Recommendations | — | ✅ (read) | ✅ (write) | ✅ |
| Spaces (GET) | ✅ | — | — | — |
| Spaces (POST/PUT/DELETE) | — | — | — | ✅ |
| Users | — | — | ✅ (GET) | ✅ |
| Roles / Permissions | — | — | — | ✅ |
| Assignments | — | — | ✅ (GET) | ✅ |

---

## 3. Auditoría del estado actual

### 3.1 Axios — `src/api/axios.js`

| Ítem | Estado | Detalle |
|------|--------|---------|
| Instancia Axios | ✅ Implementado | `baseURL: '/api'`, `Content-Type: application/json` |
| Interceptor request (JWT) | ✅ Implementado | Lee `localStorage.getItem('token')` → `Authorization: Bearer` |
| Interceptor response 401 | ✅ Implementado | Limpia localStorage, redirige a `/login` via `window.location.href` |
| Timeout configurado | ❌ Ausente | Sin timeout, las peticiones cuelgan indefinidamente si el backend no responde |
| Manejo 403 (Forbidden) | ❌ Ausente | Un 403 no produce feedback al usuario, queda silencioso |

### 3.2 Gestión del JWT — `src/context/AuthContext.jsx`

| Ítem | Estado | Detalle |
|------|--------|---------|
| Almacenamiento en localStorage | ✅ Implementado | `token` y `user` persistidos |
| Hidratación al recargar | ✅ Implementado | `useState(() => localStorage.getItem(...))` — sin flash |
| `login(email, password)` | ✅ Implementado | POST `/api/auth/login`, guarda token + user |
| `logout()` | ✅ Implementado | Limpia localStorage + estado React |
| `hasRole(role)` | ✅ Implementado | Verifica `user.roles.includes(role)` |
| `isAdmin()` / `isTrainer()` | ✅ Implementado | Shortcuts sobre `hasRole` |
| `isAuth` | ✅ Implementado | `!!token` |
| Validación de token al inicio | ❌ Ausente | Si el token expiró, el usuario sigue "logueado" hasta que haga una petición |
| Llamada a `GET /api/auth/me` al iniciar | ❌ Ausente | No se verifica que el token guardado sigue siendo válido en el servidor |
| Gestión de expiración proactiva | ❌ Ausente | No hay control de `exp` del JWT — solo se detecta el 401 al llamar un endpoint |

### 3.3 Componente Wrapper — `src/router/ProtectedRoute.jsx`

| Ítem | Estado | Detalle |
|------|--------|---------|
| Redirección si no autenticado | ✅ Implementado | `→ /login` |
| Redirección si rol incorrecto | ✅ Implementado | `→ /unauthorized` |
| Props `allowedRoles` | ✅ Implementado | Array de strings (vacío = cualquier auth) |
| PropTypes definidos | ✅ Implementado | `allowedRoles: PropTypes.arrayOf(PropTypes.string)` |
| Roles en ruta vs backend | ✅ Coinciden | `ROLE_ADMIN`, `ROLE_TRAINER` — mismo formato que JWT |

### 3.4 AppRouter — `src/router/AppRouter.jsx`

| Ítem | Estado | Detalle |
|------|--------|---------|
| Rutas públicas (login/register) | ✅ Implementado | Sin wrapper |
| Rutas autenticadas (all roles) | ✅ Implementado | `<ProtectedRoute />` sin roles |
| Rutas TRAINER+ADMIN | ✅ Implementado | `<ProtectedRoute allowedRoles={TRAINER_OR_ADMIN} />` |
| Rutas solo ADMIN | ✅ Implementado | `<ProtectedRoute allowedRoles={ADMIN} />` |
| Página `/unauthorized` | ✅ Implementado | Renderizada sin auth |
| Ruta catch-all / 404 | ❌ Ausente | URLs inexistentes no dan feedback |

### 3.5 Capa de servicios API — `src/api/*.js`

#### Archivos presentes (14 dominios)

| Archivo | Funciones implementadas | Funciones faltantes vs backend |
|---------|------------------------|-------------------------------|
| `auth.js` | `login`, `register`, `getMe` | — ✅ completo |
| `axios.js` | Instancia base + interceptores | Timeout, manejo 403 |
| `users.js` | `getUsers`, `getUserById`, `getUsersByRole`, `getActiveUsers`, `createUser`, `updateUser`, `deleteUser`, `activateUser`, `assignRole`, `removeRole` | `getUserByEmail` (`GET /users/email/{email}`) |
| `exercises.js` | *(por auditar)* | *(por auditar)* |
| `routines.js` | `getMyRoutines`, `getAllRoutines`, `getTemplates`, `getRoutineById`, `getUserRoutines`, `createRoutine`, `updateRoutine`, `deleteRoutine`, `getRoutineDetails`, `addExerciseToRoutine`, `removeExerciseFromRoutine`, `adoptTemplate` | — ✅ completo |
| `sessions.js` | `getMySessions`, `getMyRecentSessions`, `getMySessionStats`, `getUserSessions`, `getSessionById`, `startSession`, `endSession`, `updateSession` | `getSessionsByUserRange` (`/sessions/user/{id}/range`) |
| `progress.js` | `getMyProgress`, `getMyStats`, `getMyWeekly`, `getUserProgress`, `getUserStats`, `getUserWeekly`, `getSessionProgress`, `createProgress`, `updateProgress` | `getMyRange` (`/progress/my/range`), `deleteProgress` |
| `events.js` | *(por auditar)* | *(por auditar)* |
| `messages.js` | *(por auditar)* | *(por auditar)* |
| `notifications.js` | *(por auditar)* | *(por auditar)* |
| `recommendations.js` | *(por auditar)* | *(por auditar)* |
| `reports.js` | `getMyReports`, `getUserReports`, `generateReport`, `downloadReport` | `getAllReports` (solo admin) |
| `spaces.js` | *(por auditar)* | *(por auditar)* |
| `roles.js` | *(por auditar)* | *(por auditar)* |
| `permissions.js` | *(por auditar)* | *(por auditar)* |
| `assignments.js` | *(por auditar)* | *(por auditar)* |

> **Nota:** Los archivos marcados como "por auditar" deben leerse y compararse función por función contra el mapa de endpoints del backend durante la ejecución del plan.

### 3.6 Hook `useFetch` — `src/hooks/useFetch.js`

| Ítem | Estado | Detalle |
|------|--------|---------|
| Fetching genérico | ✅ Implementado | `fetchFn()` → `setData` / `setError` |
| `refetch()` mediante `refreshKey` | ✅ Implementado | Counter pattern, compatible con `useEffect` deps |
| `setData` expuesto | ✅ Implementado | Para actualizaciones optimistas |
| Loading state | ✅ Implementado | |
| Diferenciación de tipo de error | ❌ Ausente | Red error, 4xx, 5xx tratados igual |
| Cancelación de petición (AbortController) | ❌ Ausente | Race conditions posibles si el componente se desmonta |

---

## 4. Gaps vs. requisito

| Gap | Severidad | Bloquea evaluación |
|-----|-----------|-------------------|
| Timeout en Axios no configurado | Baja | No |
| Sin manejo explícito de 403 | Media | No |
| Sin validación de token al inicio de sesión (getMe) | Media | No |
| Sin catch-all 404 en router | Baja | No |
| Archivos de API no auditados completamente (exercises, events, messages, notifications, recommendations, spaces, roles, permissions, assignments) | Alta | Potencialmente sí — un endpoint mal nombrado falla en runtime |
| AbortController ausente en useFetch | Baja | No |
| `getUserByEmail` faltante en users.js | Baja | No (no usado actualmente) |

---

## 5. Checklist de implementación

> **Convención:** Ejecutar en orden. Marcar cada ítem al completarlo. Ítems ya listos se marcan desde el inicio.

---

### FASE 1 — Auditoría y corrección de capa de servicios API

**Objetivo:** Verificar que cada `src/api/*.js` tiene las funciones correctas con las rutas exactas del backend.

- [ ] **1.1** Leer `src/api/exercises.js` y comparar con endpoints de `ExerciseRestController` (`/api/exercises`). Corregir rutas o funciones faltantes.
- [ ] **1.2** Leer `src/api/events.js` y comparar con endpoints de `EventRestController` (`/api/events`). Verificar: `getUpcoming`, `getAllEvents`, `getMyEvents`, `getEventById`, `getEventRegistrations`, `registerForEvent`, `cancelRegistration`, `createEvent`, `updateEvent`, `deleteEvent`.
- [ ] **1.3** Leer `src/api/messages.js` y comparar con endpoints de `MessageRestController` (`/api/messages`). Verificar: `getInbox`, `getSent`, `getConversation`, `getUnreadCount`, `sendMessage`, `replyToMessage`, `markRead`.
- [ ] **1.4** Leer `src/api/notifications.js` y comparar con endpoints de `NotificationRestController` (`/api/notifications`). Verificar: `getMyNotifications`, `getUnread`, `getUnreadCount`, `markRead`, `markAllRead`, `createNotification`, `broadcast`.
- [ ] **1.5** Leer `src/api/recommendations.js` y comparar con endpoints de `RecommendationRestController` (`/api/recommendations`). Verificar: `getMyRecommendations`, `getUnread`, `getUnreadCount`, `getUserRecommendations`, `createRecommendation`, `updateRecommendation`, `markRead`, `deleteRecommendation`.
- [ ] **1.6** Leer `src/api/spaces.js` y comparar con endpoints de `SpaceRestController` (`/api/spaces`). Verificar: `getSpaces`, `getSpaceById`, `createSpace`, `updateSpace`, `deleteSpace`.
- [ ] **1.7** Leer `src/api/roles.js` y comparar con endpoints de `RoleRestController` (`/api/roles`). Verificar: `getRoles`, `getRoleById`, `getRolePermissions`, `getActiveRoles`, `createRole`, `updateRole`, `deleteRole`, `addPermission`, `removePermission`.
- [ ] **1.8** Leer `src/api/permissions.js` y comparar con endpoints de `PermissionRestController` (`/api/permissions`). Verificar: `getPermissions`, `getPermissionById`, `createPermission`, `updatePermission`, `deletePermission`.
- [ ] **1.9** Leer `src/api/assignments.js` y comparar con endpoints de `TrainerAssignmentRestController` (`/api/assignments`). Verificar: `getAssignments`, `getAssignmentById`, `getTrainerAssignments`, `getUserAssignment`, `checkAssignment`, `createAssignment`, `updateAssignment`, `deleteAssignment`.
- [ ] **1.10** Añadir funciones faltantes detectadas en los pasos 1.1–1.9. Para cada función nueva el patrón es:
  ```js
  export const nombreFuncion = async (params) => {
    const res = await api.METHOD('/ruta/{param}')
    return res.data
  }
  ```
- [ ] **1.11** Verificar que `src/api/sessions.js` usa `/sessions` (no `/workoutsessions`) — la ruta del backend es `/api/sessions` según el controlador. Corregir si hay discrepancia.

---

### FASE 2 — Hardening de Axios (`src/api/axios.js`)

**Objetivo:** Hacer la instancia Axios más robusta sin cambiar la interfaz que ya usan los servicios.

- [ ] **2.1** Añadir `timeout: 15000` (15 s) a la configuración de la instancia:
  ```js
  const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
  })
  ```
- [ ] **2.2** Añadir manejo de 403 en el interceptor de respuesta para mostrar feedback claro al usuario sin redirigir (ya que el usuario está autenticado, solo no tiene permiso):
  ```js
  if (error.response?.status === 403) {
    // No redirigir — dejar que el componente maneje el error
    // El interceptor solo rechaza la promesa para que el catch del componente lo maneje
  }
  ```
  > **Nota:** No redirigir en 403 — el `ProtectedRoute` ya previene la navegación a rutas no permitidas. El 403 puede ocurrir por discrepancias entre rol del JWT y permisos del backend; el componente receptor debe mostrar un `<Alert type="error">`.
- [ ] **2.3** Añadir manejo de timeout expirado (error `ECONNABORTED` de Axios) en el interceptor para distinguirlo de errores de servidor:
  ```js
  if (error.code === 'ECONNABORTED') {
    // Timeout — el backend no respondió a tiempo
    return Promise.reject(new Error('El servidor no respondió. Verifica tu conexión.'))
  }
  ```

---

### FASE 3 — Validación de token al iniciar (`src/context/AuthContext.jsx`)

**Objetivo:** Garantizar que un token caducado almacenado en localStorage se detecta y limpia antes de que el usuario intente una operación.

- [ ] **3.1** Añadir un `useEffect` en `AuthProvider` que al montar llame `GET /api/auth/me` si hay token guardado. Si devuelve 401, llamar `logout()`:
  ```js
  useEffect(() => {
    if (!token) return
    authApi.getMe().catch(() => logout())
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  ```
  > **Importante:** El `useEffect` solo se ejecuta al montar — no en cada render. El array de deps vacío es intencional; `logout` se omite del array para no causar re-renders infinitos (patrón documentado).

- [ ] **3.2** Mientras se valida el token (estado inicial), mostrar un spinner de pantalla completa para evitar que `ProtectedRoute` redirija a `/login` prematuramente antes de que se confirme la sesión. Añadir estado `initializing`:
  ```js
  const [initializing, setInitializing] = useState(!!token)

  useEffect(() => {
    if (!token) return
    authApi.getMe()
      .catch(() => logout())
      .finally(() => setInitializing(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // En el return del Provider:
  if (initializing) return <div className="page"><Spinner /></div>
  ```
  > Si no se implementa este paso, el comportamiento actual (sin validación) sigue siendo funcional — solo puede mostrar contenido protegido brevemente hasta que llegue el 401 en la primera petición real.

---

### FASE 4 — Completar AppRouter (`src/router/AppRouter.jsx`)

**Objetivo:** Cubrir rutas no definidas actualmente.

- [ ] **4.1** Añadir ruta catch-all al final del router para URLs no existentes:
  ```js
  { path: '*', element: <Navigate to="/home" replace /> }
  ```
  > Dentro de `Layout` (rutas autenticadas) esto redirige al home. Para rutas totalmente desconocidas fuera del layout, el `createBrowserRouter` ya muestra error 404 por defecto — esta redirección es para URLs dentro de la app que no existen.

---

### FASE 5 — `useFetch` con AbortController (`src/hooks/useFetch.js`)

**Objetivo:** Evitar `setState on unmounted component` cuando el usuario navega rápido entre páginas.

- [ ] **5.1** Añadir AbortController al `useEffect`:
  ```js
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    fetchFn()
      .then((data) => { if (!controller.signal.aborted) setData(data) })
      .catch((err) => { if (!controller.signal.aborted) setError(err) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, refreshKey])
  ```
  > **Nota:** La mayoría de las funciones en `src/api/*.js` no aceptan `signal` todavía — este cambio protege el estado React pero no cancela la petición HTTP real. Para cancelación HTTP completa se necesitaría pasar `signal` a axios, lo cual es una mejora opcional futura.

---

### FASE 6 — Verificación de integración

**Objetivo:** Confirmar que los 3 pilares del Objetivo 3 funcionan end-to-end.

#### 6.1 — Verificar Axios + JWT

- [ ] **6.1.1** Arrancar backend: `cd proyecto-final-printline/activity && mvn spring-boot:run`
- [ ] **6.1.2** Arrancar frontend: `cd icesi-activa-frontend && npm run dev`
- [ ] **6.1.3** Abrir DevTools → Network. Hacer login con `student1@icesi.edu.co` / `password123`. Verificar:
  - Petición POST `/api/auth/login` → 200 con `{ token, id, name, email, roles }`
  - Peticiones subsiguientes incluyen header `Authorization: Bearer <token>`
- [ ] **6.1.4** Navegar a `/progress`. Verificar que `GET /api/progress/my` retorna 200 con datos reales.
- [ ] **6.1.5** Abrir la consola y ejecutar `localStorage.setItem('token', 'tokeninvalido')`. Recargar la página. Verificar que en la FASE 3 implementada, `getMe` retorna 401 y la app redirige a `/login` automáticamente.
- [ ] **6.1.6** Verificar timeout: Con el backend detenido, intentar login. Verificar que tras 15 s se muestra error (no queda colgado).

#### 6.2 — Verificar gestión JWT por rol

- [ ] **6.2.1** Login como `admin@icesi.edu.co` → verificar que el objeto `user` en localStorage contiene `roles: ["ROLE_ADMIN"]`.
- [ ] **6.2.2** Login como `trainer1@icesi.edu.co` → verificar `roles: ["ROLE_TRAINER"]`.
- [ ] **6.2.3** Login como `student1@icesi.edu.co` → verificar `roles: ["ROLE_STUDENT"]`.

#### 6.3 — Verificar ProtectedRoute (Wrapper)

- [ ] **6.3.1** Sin login, intentar acceder a `http://localhost:5173/home` → debe redirigir a `/login`.
- [ ] **6.3.2** Con sesión de `student1`, intentar acceder a `http://localhost:5173/admin` → debe redirigir a `/unauthorized`.
- [ ] **6.3.3** Con sesión de `student1`, intentar acceder a `http://localhost:5173/exercises/new` → debe redirigir a `/unauthorized`.
- [ ] **6.3.4** Con sesión de `trainer1`, acceder a `http://localhost:5173/exercises/new` → debe mostrar el formulario.
- [ ] **6.3.5** Con sesión de `trainer1`, intentar acceder a `http://localhost:5173/admin/users` → debe redirigir a `/unauthorized`.
- [ ] **6.3.6** Con sesión de `admin`, acceder a `http://localhost:5173/admin/users` → debe mostrar la tabla de usuarios.

#### 6.4 — Verificar capa de servicios

- [ ] **6.4.1** Login como `admin`, navegar por todos los módulos del panel admin. Verificar que no hay errores 404 en Network (rutas de API incorrectas).
- [ ] **6.4.2** Login como `trainer1`, navegar a `/trainer/users`. Verificar que se cargan los usuarios asignados.
- [ ] **6.4.3** Login como `student1`, crear una rutina y agregarle un ejercicio. Verificar que el POST `/api/routines` y el POST `/api/routines/{id}/exercises` retornan 201.
- [ ] **6.4.4** Login como `student1`, iniciar una sesión de workout (`/routines/:id/session`). Verificar que POST `/api/sessions/start` y POST `/api/progress` funcionan.
- [ ] **6.4.5** Generar y descargar un reporte desde `/reports`. Verificar que el PDF se descarga correctamente.

---

## 6. Resumen de archivos a modificar

| Archivo | Tipo de cambio |
|---------|---------------|
| `src/api/axios.js` | Añadir timeout, manejo 403, manejo timeout error |
| `src/api/exercises.js` | Auditar y completar funciones |
| `src/api/events.js` | Auditar y completar funciones |
| `src/api/messages.js` | Auditar y completar funciones |
| `src/api/notifications.js` | Auditar y completar funciones |
| `src/api/recommendations.js` | Auditar y completar funciones |
| `src/api/spaces.js` | Auditar y completar funciones |
| `src/api/roles.js` | Auditar y completar funciones |
| `src/api/permissions.js` | Auditar y completar funciones |
| `src/api/assignments.js` | Auditar y completar funciones |
| `src/context/AuthContext.jsx` | Añadir validación de token al iniciar (`getMe` + estado `initializing`) |
| `src/hooks/useFetch.js` | Añadir AbortController |
| `src/router/AppRouter.jsx` | Añadir ruta catch-all `*` |

---

## 7. Criterios de aceptación del Objetivo 3

| Criterio | Cómo verificar |
|----------|---------------|
| Axios está integrado como cliente HTTP único | Todo `fetch()` nativo ha sido reemplazado — no existe en `src/api/` |
| Toda petición autenticada lleva JWT en header | Network tab → `Authorization: Bearer <token>` en cada request |
| 401 provoca logout y redirección a /login | Simular token inválido → app redirige automáticamente |
| Token expirado se detecta al recargar | Forzar token inválido en localStorage → recargar → redirect a /login |
| ProtectedRoute redirige no autenticados | URL directa sin login → `/login` |
| ProtectedRoute redirige rol incorrecto | STUDENT accede a `/admin` → `/unauthorized` |
| Todos los endpoints de API están mapeados | 0 errores 404 al navegar por todos los módulos |
| `npm run lint` pasa | 0 errores — los nuevos archivos deben tener PropTypes si aplica |

---

## 8. Referencias

- `src/api/axios.js` — instancia Axios base
- `src/context/AuthContext.jsx` — estado de autenticación global
- `src/router/ProtectedRoute.jsx` — componente wrapper de roles
- `src/router/AppRouter.jsx` — definición de rutas
- `src/hooks/useFetch.js` — hook de fetching
- `ImplementacionRest.md` — Objetivo 3
- Backend: `SecurityConfig.java`, `JwtUtils.java`, `JwtAuthenticationFilter.java`
- Backend: `AuthRestController`, `UserRestController`, y todos los RestControllers en `/api/`
