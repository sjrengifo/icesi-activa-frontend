# Icesi Activa — Frontend

**Autor:** Samuel Rengifo · A00404150
**Curso:** Desarrollo Web — Proyecto Final
**Tipo:** Single Page Application (SPA) en React

> **Objetivo del proyecto:** desarrollar una SPA con React implementando librerías clave y hooks esenciales para optimizar la funcionalidad y la experiencia del usuario.

---

## 1. Contexto

**Icesi Activa** es una plataforma web para la Universidad Icesi que centraliza la actividad física del bienestar universitario: estudiantes y colaboradores crean rutinas, registran progreso y reciben retroalimentación de entrenadores certificados; los administradores gestionan usuarios, ejercicios, espacios y eventos. La plataforma integra notificaciones en tiempo real, mensajería entrenador↔usuario y reportes en PDF.

Este repositorio corresponde **solo al frontend**. El backend (Spring Boot + JWT) vive en `proyecto-final-printline/` y expone una API REST en `/api/**` y un endpoint STOMP en `/ws`.

**Despliegue en producción:** http://3.142.222.50/ (EC2 + Docker + Nginx — ver §8).

**Demo en video:** https://youtu.be/rK31sVayK6Q

---

## 2. Stack

| Capa | Tecnología |
|---|---|
| Build | **Vite 8** |
| Lenguaje | **TypeScript 6** (migrado desde JS — ver rúbrica extra §10.2) |
| UI | **React 19** + `react-router-dom` v7 |
| Estilos | **TailwindCSS v4** (plugin oficial Vite) + design tokens propios en `src/styles/base.css` |
| HTTP | **Axios** con interceptors (`src/api/axios.ts`) |
| Server-state | **TanStack Query v5** (`src/lib/queryClient.ts`) |
| Client-state | **Redux Toolkit** + **redux-persist** (`src/store/`) |
| Realtime | **STOMP sobre SockJS** (`@stomp/stompjs` + `sockjs-client`) |
| PDF | **jspdf** (descarga de reportes) |
| Charts | **recharts** (gráficos de progreso) |
| Calidad | **ESLint** flat config con `--max-warnings=0` + **Husky** (pre-commit & pre-push) |

---

## 3. Comandos

```bash
npm install
npm run dev        # Vite en http://localhost:5173 (proxy /api y /ws → :8080)
npm run build      # tsc -b && vite build
npm run lint       # ESLint estricto (cero warnings)
npm run lint:fix   # Auto-fix
npm run preview    # Sirve dist/
```

---

## 4. Estructura

```
src/
├── api/                     # Capa HTTP (un módulo por dominio del backend)
│   ├── axios.ts             # Instancia única + interceptors (JWT, 401, timeout)
│   ├── auth.ts users.ts routines.ts exercises.ts events.ts ...
│   ├── socket.ts            # Cliente STOMP/SockJS con JWT en header CONNECT
│   └── queries/             # Hooks TanStack Query por dominio
├── components/
│   ├── ui/                  # Primitivas reutilizables (Button, Card, Modal, Spinner, Alert, Badge, Avatar, EmptyState, StatCard, Toast)
│   ├── forms/               # FormField, PasswordInput, SearchBar, FilterTabs, Toggle, RangeWithInput
│   ├── layout/              # Navbar + layout shell
│   ├── AuthBootstrap.tsx    # Conecta Redux → axios
│   └── SocketBridge.tsx     # Monta el cliente STOMP cuando hay sesión
├── context/
│   ├── AuthContext.tsx      # Wrapper sobre Redux con la API legacy useAuth()
│   └── NotificationsContext.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useFetch.ts          # Adapter sobre TanStack Query (legacy)
│   └── useUnreadCounts.ts
├── pages/                   # Una carpeta por dominio funcional (admin/, auth/, events/, routines/, progress/, reports/, …)
├── router/
│   ├── AppRouter.tsx        # createBrowserRouter con todas las rutas
│   └── ProtectedRoute.tsx   # Wrapper de autenticación + control por rol
├── store/                   # Redux Toolkit + redux-persist
│   └── slices/{auth,notifications}Slice.ts
├── styles/base.css          # Design tokens (CSS vars) + tipografía + resets
├── lib/queryClient.ts
└── types/, utils/
```

---

## 5. Cómo se cumple cada requerimiento de la rúbrica

### 5.1 Desarrollo de componentes

| Criterio | Dónde está | Evidencia |
|---|---|---|
| **a. Componentes reutilizables** | `src/components/ui/*` (Button, Card, Modal, Spinner, Alert, Badge, Avatar, EmptyState, StatCard, Toast) y `src/components/forms/*` (FormField, PasswordInput, SearchBar, FilterTabs, Toggle) | Todas las pantallas componen estas primitivas; los tokens viven en `src/styles/base.css` (`--color-bg`, `--color-accent`, `--radius`, …) para que cambiar un token actualice todo. |
| **b. Componentes página** | `src/pages/<dominio>/*Page.tsx` | `LoginPage`, `RoutineListPage`, `RoutineDetailPage`, `RoutineFormPage`, `RoutineHistoryPage`, `AdminUsersPage`, `AdminAssignmentsPage`, `EventsPage`, `ReportsPage`, `MessagesPage`, etc. — montadas en `AppRouter.tsx`. |
| **c. Hooks de React** | En toda la base de código | `useState` (formularios, filtros, modales), `useEffect` (efectos secundarios, suscripciones STOMP), `useMemo`/`useCallback` (memoización de listas y handlers), `useId` (en `useFetch` para aislar query-keys), `useContext` (`useAuth`, `useNotifications`). Hooks custom: `useAuth`, `useFetch`, `useUnreadCounts`. |
| **d. Librería de estilos** | **TailwindCSS v4** vía `@tailwindcss/vite`, coexistiendo con un mini design-system en `src/styles/base.css` (bloque `@theme` con tokens compartidos). Fuentes: **Syne** (titulares) + **DM Sans** (cuerpo). |
| **e. react-router-dom** | `src/router/AppRouter.tsx` usa `createBrowserRouter` con rutas públicas (`/login`, `/register`, `/unauthorized`) fuera del layout y rutas protegidas anidadas dentro. |

### 5.2 Calidad de código

| Criterio | Dónde está | Evidencia |
|---|---|---|
| **a. ESLint estricto** | `eslint.config.js` (flat config) | Reglas activadas: `no-debugger: error`, `eqeqeq: error`, `no-var`, `prefer-const`, `no-duplicate-imports`, `react/jsx-no-duplicate-props`, plus `react-hooks/*` y `@typescript-eslint/consistent-type-imports`. Script: `npm run lint` corre con `--max-warnings=0` → un warning rompe el build. |
| **b. Husky — pre-commit (lint)** | `.husky/pre-commit` (en la raíz del monorepo) → `cd icesi-activa-frontend && npm run lint`. Bloquea el commit si hay errores o warnings. |
| **b. Husky — pre-push (build)** | `.husky/pre-push` → `cd icesi-activa-frontend && npm run build`. Garantiza que lo que se sube compila (incluye `tsc -b`). |

### 5.3 Integración de servicios y autenticación

| Criterio | Dónde está | Evidencia |
|---|---|---|
| **a. Axios** | `src/api/axios.ts` — instancia única con `baseURL: '/api'`, `timeout: 15000`. Cada dominio (`auth.ts`, `routines.ts`, `events.ts`, …) usa esta instancia, nunca `axios` directamente. |
| **b. Gestión del JWT** | El interceptor de request inyecta `Authorization: Bearer <token>` desde el store de Redux. El interceptor de response detecta `401` → limpia Redux-persist y redirige a `/login`; deja pasar `403` para que la página lo maneje; convierte `ECONNABORTED` (timeout) a un mensaje legible. |
| **c. Restricción por rol (Wrapper)** | `src/router/ProtectedRoute.tsx` recibe `allowedRoles={['ROLE_ADMIN', 'ROLE_TRAINER']}`. Se anida en `AppRouter.tsx`: el wrapper externo exige sesión, los wrappers internos exigen rol. Falla → `/unauthorized` (no `/login`). |

### 5.4 Diseño

- Identidad visual: paleta **navy/lime/cream** (deportiva, contraste alto), tipografía dual **Syne + DM Sans**.
- Diseño **responsive** mobile-first vía Tailwind (`md:`, `lg:`).
- Animaciones sutiles, foco accesible, contraste AA, estados vacíos consistentes (`EmptyState`).
- Documentado en `iaSpecs/frontend-spec.md`.

### 5.5 Despliegue

Ver §8. URL pública: **http://3.142.222.50/**.

---

## 6. Puntajes adicionales

### 6.1 Manejo de estados y persistencia (Redux)

- `@reduxjs/toolkit` + `redux-persist` configurados en `src/store/index.ts`.
- **Slice `auth`** → persistido en `localStorage` (clave `persist:auth`): token, usuario, roles. Sobrevive a reloads.
- **Slice `notifications`** → efímero, alimentado por STOMP en tiempo real.
- El interceptor de Axios lee el token desde el store vía un getter inyectado (evita ciclos de import).
- `useAuth()` envuelve los selectores/acciones de Redux para mantener compatibilidad con la API previa.

### 6.2 Migración Vite → Vite-TS

- Migración completada: archivos en `.ts` / `.tsx`, `tsconfig.app.json` con strict-ish habilitado.
- ESLint con bloque dedicado para TS (`typescript-eslint`) que activa `@typescript-eslint/consistent-type-imports` (`error`), `no-explicit-any` (`warn`), `no-unused-vars` (`error`).
- El pre-push corre `tsc -b` como parte de `npm run build`.

### 6.3 WebSockets

- `src/api/socket.ts` crea un cliente **STOMP sobre SockJS** que se conecta a `/ws` con `Authorization: Bearer <token>` en el frame `CONNECT`.
- `src/components/SocketBridge.tsx` monta el cliente cuando hay sesión y suscribe a:
  - `/topic/notifications` → eventos broadcast (nuevo evento, nuevo espacio).
  - `/user/queue/messages` → mensajes punto-a-punto entrenador→usuario.
- Los frames se despachan al slice `notifications` de Redux → toasts en pantalla + contador de no leídos en la navbar.

---

## 7. Flujos de usuario (cómo verificar cada requerimiento del producto)

Todas las pruebas asumen el sitio desplegado y los usuarios seed (contraseña `password123`):

| Email | Rol |
|---|---|
| `admin@icesi.edu.co` | ADMIN |
| `entrenador@icesi.edu.co` | TRAINER |
| `estudiante@icesi.edu.co` | STUDENT |
| `empleado@icesi.edu.co` | EMPLOYEE |

| # | Requerimiento | Flujo para evidenciarlo |
|---|---|---|
| **1** | Iniciar sesión con cuenta institucional | Abrir `/login` → ingresar correo + contraseña → redirige a `/home` con sesión persistida (refrescar mantiene la sesión gracias a redux-persist). |
| **2** | Crear/editar rutinas eligiendo ejercicios | Login como `estudiante` → "Mis rutinas" → **Nueva rutina** → en `RoutineFormPage` agregar ejercicios desde el catálogo (`AddExerciseModal`) o crear personalizados → guardar → aparece en la lista. |
| **3** | Catálogo de ejercicios (tipo, dificultad, video) | "Ejercicios" → ver tarjetas con `type` (cardio/strength/mobility), `difficulty`, `durationMinutes`, link a `videoUrl`. Filtros por tipo y dificultad. |
| **4** | Registrar progreso (reps, tiempo, esfuerzo) | Dentro de una rutina, abrir **Sesión** → registrar reps/series/tiempo/esfuerzo por ejercicio → "Finalizar sesión" → queda en historial. |
| **5** | Entrenador ve rutinas/progreso de asignados | Login como `entrenador` → "Mis estudiantes" → seleccionar uno → ver sus rutinas y métricas en tarjetas + gráfico. |
| **6** | Entrenador genera recomendaciones | En la vista del estudiante asignado → "Recomendaciones" → crear texto/sugerencia → el estudiante la ve en su panel. |
| **7** | Entrenador sube rutinas prediseñadas | Como `entrenador`, **Rutinas → Plantillas → Nueva** → los estudiantes la ven en la pestaña "Plantillas" y pueden adoptarla. |
| **8** | Eventos y espacios | Login cualquiera → "Eventos" o "Espacios" → ver listado con horarios; admin puede crear/editar. |
| **9** | Panel administrativo | Login como `admin` → módulo **Admin** con sub-secciones: Usuarios, Roles & Permisos, Asignaciones entrenador↔usuario, Espacios, Ejercicios, Eventos. |
| **10** | Historial de actividades y rutinas | "Mi progreso → Historial" → ver sesiones anteriores con métricas y rutina asociada. |
| **11** | Estadísticas con gráficos (recharts) | "Mi progreso" → gráficos de progreso semanal y mensual (volumen, sesiones, esfuerzo promedio). |
| **12** | Seguridad y control de acceso por rol | Intentar entrar a `/admin/users` como `estudiante` → redirige a `/unauthorized`. El JWT viaja en `Authorization`; expira → 401 → logout automático. |
| **13** | UI accesible y responsive | Probar el sitio en móvil (DevTools 360×640): navbar colapsa, formularios apilan, tablas se vuelven listas. Foco visible, contrastes AA. |
| **14** | Reportes PDF | "Mi progreso → Descargar reporte (PDF)" → genera con **jspdf** un PDF con métricas, rutinas y gráfico embebido. |
| **15** | Notificaciones en tiempo real (WS) | Sesión A como `estudiante`, sesión B como `admin` → admin crea un nuevo evento → en la sesión A aparece un toast y se incrementa el contador de la campana **sin recargar**. |
| **16** | Mensajes entrenador → usuario | Sesión A como `entrenador`, sesión B como `estudiante` (asignado) → trainer envía mensaje desde "Mis estudiantes → chat" → student lo recibe al instante (STOMP `/user/queue/messages`). |

---

## 8. Despliegue

La aplicación está corriendo en una instancia **EC2 t3.micro (Amazon Linux 2023)** orquestada con **Docker Compose**:

```
http://3.142.222.50/
       │
       ▼ (nginx :80)
       ├─ /            → SPA estática (dist/ buildeado con Vite)
       ├─ /api/        → reverse proxy → backend:8080 (Spring Boot)
       └─ /ws/         → reverse proxy con Upgrade headers → backend:8080
```

Servicios docker-compose:

- `frontend` — `nginx:1.27-alpine` sirviendo `dist/` y haciendo reverse proxy.
- `backend`  — Spring Boot 4.0.3 (Java 17, WAR ejecutable, perfil `prod`).
- `db`       — `mysql:8.0` con volumen persistente `db_data`.

Pasos completos en `../DEPLOY.md` (raíz del repositorio). Resumen para redeploy:

```bash
ssh -i icesi-activa.pem ec2-user@3.142.222.50
cd ~/app
git pull   # o rsync
sudo docker compose up -d --build
sudo docker compose logs -f backend
```

---

## 9. Decisiones técnicas relevantes

- **TanStack Query + Redux**: Redux solo para *client state* (auth, notificaciones efímeras). El *server state* (listas, detalles) lo maneja TanStack Query — cachea, refetch en focus, invalidación dirigida. Es deliberado: Redux para lo que persiste, Query para lo remoto.
- **Wrapper `ProtectedRoute` anidado en vez de HOC por página**: `createBrowserRouter` permite expresar roles de forma declarativa anidando `<ProtectedRoute allowedRoles={...} />` dentro de otro. Esto evita repetir lógica en cada página.
- **Tokens CSS en `:root` + Tailwind**: Tailwind se usa para utilidades de layout; los colores/tipografía vienen de variables CSS para poder hacer rebrand sin tocar componentes.
- **Husky en la raíz del monorepo** (no en `icesi-activa-frontend/.husky`): porque el repo contiene frontend + backend + specs y los hooks deben funcionar desde cualquier `git commit`.

---

## 10. Créditos

Proyecto desarrollado por **Samuel Rengifo — A00404150** para el curso de Computacion en Internet II, Universidad Icesi.
