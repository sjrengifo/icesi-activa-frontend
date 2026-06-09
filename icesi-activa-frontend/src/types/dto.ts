/**
 * DTOs compartidos del backend Spring Boot (`/api/**`).
 *
 * No intentan replicar el 100% de cada respuesta — sólo los campos que el
 * frontend lee. Cualquier campo extra del backend es ignorado por TS sin
 * romper. Se prefiere precisión sobre cobertura.
 */

// ─── Auth ───────────────────────────────────────────────────────────────────
// Las cuatro roles conocidos; el `(string & {})` mantiene el autocompletado
// para esos valores pero deja pasar cualquier string que el backend pueda
// agregar a futuro sin romper el frontend.
export type Role =
  | 'ROLE_ADMIN'
  | 'ROLE_TRAINER'
  | 'ROLE_STUDENT'
  | 'ROLE_EMPLOYEE'
  | (string & {})

export interface AuthUser {
  id: number
  email: string
  name: string
  roles: Role[]
  profilePicture?: string | null
}

export interface LoginResponse extends AuthUser {
  token: string
}

export interface MeResponse extends AuthUser {
  active?: boolean
  registrationDate?: string
  lastAccess?: string
}

// ─── Progress ───────────────────────────────────────────────────────────────
export interface ProgressResponse {
  id: number
  completedSets?: number | null
  completedReps?: number | null
  completedTime?: number | null
  weightUsed?: number | null
  effortLevel?: number | null
  notesText?: string | null
  isCompleted?: boolean
  heartRate?: number | null
  distanceValue?: number | null
  userId?: number
  userName?: string
  exerciseId?: number
  exerciseName?: string
  workoutSessionId?: number
  sessionDate?: string | null
}

export interface ProgressStats {
  totalSessions?: number
  completedExercises?: number
  avgEffortLevel?: number | null
  progressLast30Days?: number
}

export interface WeeklyStats {
  weekStart?: string
  weekEnd?: string
  totalRecords?: number
  completedExercises?: number
  avgEffortLevel?: number | null
  byDayOfWeek?: Record<string, number>
}

// ─── Recommendations ────────────────────────────────────────────────────────
export interface RecommendationResponse {
  id: number
  recommendationTitle: string
  recommendationContent: string
  recommendationType: string
  recommendationDate: string
  readFlag: boolean
  readDate?: string | null
  validUntilDate?: string | null
  trainerId: number
  trainerName: string
  userId: number
  userName: string
}

// ─── Sessions ───────────────────────────────────────────────────────────────
export interface WorkoutSession {
  id: number
  routineId?: number | null
  sessionDate?: string | null
  startTime?: string | null
  endTime?: string | null
  notes?: string | null
  notesText?: string | null
  userId?: number
}

// ─── Routines ───────────────────────────────────────────────────────────────
export interface RoutineDetail {
  id: number
  orderNumber: number
  repetitions?: number | null
  setsNumber?: number | null
  weekDay: string
  restSeconds?: number | null
  weightValue?: number | null
  notesText?: string | null
  exerciseId: number
  exerciseName: string
  exerciseType?: string | null
}

export interface Routine {
  id: number
  routineName?: string
  name?: string
  routineDesc?: string
  description?: string
  weeklyFrequency?: number
  startDate?: string | null
  endDate?: string | null
  isTemplate?: boolean
  template?: boolean
  isActive?: boolean
  active?: boolean
  ownerId?: number
  ownerName?: string
  details?: RoutineDetail[]
}

// ─── Notifications ─────────────────────────────────────────────────────────
export interface NotificationPayload {
  type?: string
  notificationType?: string
  title?: string
  notificationTitle?: string
  content?: string
  notificationContent?: string
  priorityLevel?: string
  referenceId?: number | string
  referenceType?: string
  sendDate?: string
  readFlag?: boolean
}

export interface MessagePayload {
  id?: number
  senderId: number
  senderName?: string
  receiverId?: number
  receiverName?: string
  messageContent: string
  sendDate?: string
  readFlag?: boolean
}
