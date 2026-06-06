import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export const TOPIC_NOTIFICATIONS = '/topic/notifications'

/**
 * Crea (sin activar) un Client STOMP autenticado con JWT.
 * El handshake usa SockJS hacia /ws (proxy en dev → backend :8080).
 * El token viaja como header CONNECT, no como query param.
 *
 * @param {string} token - JWT Bearer (sin prefijo).
 * @param {{ onMessage: (payload: object) => void, onConnect?: () => void, onError?: (err: Error) => void }} handlers
 * @returns {Client}
 */
export function createStompClient(token, { onMessage, onConnect, onError }) {
  const client = new Client({
    webSocketFactory: () => new SockJS('/ws'),
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
  })

  client.onConnect = () => {
    client.subscribe(TOPIC_NOTIFICATIONS, (frame) => {
      try {
        onMessage(JSON.parse(frame.body))
      } catch (e) {
        if (onError) onError(e)
      }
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
