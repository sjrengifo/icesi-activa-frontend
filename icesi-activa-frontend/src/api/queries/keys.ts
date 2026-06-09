/**
 * Fábrica centralizada de query keys.
 *
 * Convenciones:
 * - El primer elemento siempre es el dominio (`spaces`, `messages`, etc.).
 * - El segundo discrimina el "kind" (`list`, `detail`, `unread`...).
 * - Los args van después.
 *
 * Esto permite invalidar a distintos niveles:
 *   - `qk.spaces.all()` → invalida toda la familia de queries de spaces.
 *   - `qk.spaces.list()` → solo la lista filtrada.
 *   - `qk.spaces.byId(1)` → solo el detalle.
 */
export const qk = {
  spaces: {
    all: () => ['spaces'] as const,
    list: (filters?: { type?: string; openAccess?: boolean }) =>
      ['spaces', 'list', filters ?? null] as const,
    byId: (id: number | string) => ['spaces', 'detail', id] as const,
  },

  recommendations: {
    all: () => ['recommendations'] as const,
    mine: () => ['recommendations', 'mine'] as const,
    unreadCount: () => ['recommendations', 'mine', 'unread', 'count'] as const,
    byTrainer: (trainerId: number) => ['recommendations', 'by-trainer', trainerId] as const,
    byUser: (userId: number) => ['recommendations', 'by-user', userId] as const,
  },

  messages: {
    all: () => ['messages'] as const,
    inbox: () => ['messages', 'inbox'] as const,
    sent: () => ['messages', 'sent'] as const,
    unreadCount: () => ['messages', 'unread', 'count'] as const,
    conversation: (otherUserId: number) =>
      ['messages', 'conversation', otherUserId] as const,
  },

  notifications: {
    all: () => ['notifications'] as const,
    mine: () => ['notifications', 'mine'] as const,
    unreadCount: () => ['notifications', 'unread', 'count'] as const,
  },

  progress: {
    all: () => ['progress'] as const,
    my: () => ['progress', 'my'] as const,
    myStats: () => ['progress', 'my', 'stats'] as const,
    myWeekly: () => ['progress', 'my', 'weekly'] as const,
    user: (userId: number | string) => ['progress', 'user', userId] as const,
    userStats: (userId: number | string) => ['progress', 'user', userId, 'stats'] as const,
  },

  routines: {
    all: () => ['routines'] as const,
    mine: () => ['routines', 'mine'] as const,
    templates: () => ['routines', 'templates'] as const,
    byId: (id: number | string) => ['routines', 'detail', id] as const,
    details: (id: number | string) => ['routines', 'details', id] as const,
  },

  sessions: {
    all: () => ['sessions'] as const,
    mine: () => ['sessions', 'mine'] as const,
    byId: (id: number | string) => ['sessions', 'detail', id] as const,
  },

  roles: {
    all: () => ['roles'] as const,
    list: () => ['roles', 'list'] as const,
    byId: (id: number | string) => ['roles', 'detail', id] as const,
  },

  users: {
    all: () => ['users'] as const,
    list: () => ['users', 'list'] as const,
    byId: (id: number | string) => ['users', 'detail', id] as const,
  },

  auth: {
    me: () => ['auth', 'me'] as const,
  },
} as const
