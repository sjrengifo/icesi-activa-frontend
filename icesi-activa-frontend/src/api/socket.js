import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export const TOPIC_NOTIFICATIONS = '/topic/notifications'
export const QUEUE_USER_MESSAGES = '/user/queue/messages'

/**
 * Crea (sin activar) un Client STOMP autenticado con JWT.
 * El handshake usa SockJS hacia /ws (proxy en dev → backend :8080).
 * El token viaja como header CONNECT, no como query param.
 *
 * @param {string} token - JWT Bearer (sin prefijo).
 * @param {object} handlers
 * @param {Object.<string, (payload: object) => void>} [handlers.subscriptions]
 *   Mapa destino→handler. Se invoca por cada frame recibido en ese destino.
 * @param {(payload: object) => void} [handlers.onMessage]
 *   Atajo legacy: si se pasa, equivale a subscriptions[TOPIC_NOTIFICATIONS].
 * @param {() => void} [handlers.onConnect]
 * @param {(err: Error) => void} [handlers.onError]
 * @returns {Client}
 */
export function createStompClient(token, { subscriptions, onMessage, onConnect, onError } = {}) {
  const handlers = { ...(subscriptions || {}) }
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
          if (onError) onError(e)
        }
      })
    })
    if (onConnect) onConnect()
  }

  client.onStompError = (frame) => {
    if (onError) onError(new Error(frame.headers?.message || 'STOMP error'))
  }

  client.onWebSocketError = (evt) => {
    if (onError) onError(new Error(evt?.message || 'WebSocket error'))
  }

  return client
}
