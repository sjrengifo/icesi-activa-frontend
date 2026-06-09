import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export const TOPIC_NOTIFICATIONS = '/topic/notifications'
export const QUEUE_USER_MESSAGES = '/user/queue/messages'

// Cada destino STOMP puede llevar un payload de forma distinta. Para que el
// mapa de subscripciones sea contravariante (y los call-sites puedan tipar
// su handler con su DTO específico) usamos `any` aquí intencionalmente.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type StompHandler = (payload: any) => void

export interface StompHandlers {
  /** Mapa destino → handler. Se invoca por cada frame recibido en ese destino. */
  subscriptions?: Record<string, StompHandler>
  /** Atajo legacy: equivale a `subscriptions[TOPIC_NOTIFICATIONS]`. */
  onMessage?: StompHandler
  onConnect?: () => void
  onError?: (err: Error) => void
}

/**
 * Crea (sin activar) un Client STOMP autenticado con JWT.
 * El handshake usa SockJS hacia /ws (proxy en dev → backend :8080).
 * El token viaja como header CONNECT, no como query param.
 */
export function createStompClient(
  token: string,
  { subscriptions, onMessage, onConnect, onError }: StompHandlers = {},
): Client {
  const handlers: Record<string, StompHandler> = { ...(subscriptions ?? {}) }
  if (onMessage && !handlers[TOPIC_NOTIFICATIONS]) {
    handlers[TOPIC_NOTIFICATIONS] = onMessage
  }

  const client = new Client({
    webSocketFactory: () => new SockJS('/ws'),
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
  })

  client.onConnect = () => {
    Object.entries(handlers).forEach(([destination, handler]) => {
      client.subscribe(destination, (frame) => {
        try {
          handler(JSON.parse(frame.body))
        } catch (e) {
          if (onError) onError(e instanceof Error ? e : new Error(String(e)))
        }
      })
    })
    if (onConnect) onConnect()
  }

  client.onStompError = (frame) => {
    if (onError) onError(new Error(frame.headers?.message || 'STOMP error'))
  }

  client.onWebSocketError = (evt: Event & { message?: string }) => {
    if (onError) onError(new Error(evt?.message || 'WebSocket error'))
  }

  return client
}
