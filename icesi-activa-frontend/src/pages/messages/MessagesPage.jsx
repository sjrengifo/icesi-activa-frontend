import { useState, useEffect, useMemo } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as messagesApi from '../../api/messages'
import * as usersApi from '../../api/users'
import * as assignmentsApi from '../../api/assignments'
import { timeAgo } from '../../utils/formatDate'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationsContext'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'

const isUnread = (m) => !(m.readFlag ?? m.read)

/**
 * Vista de mensajería tipo chat: lista de contactos a la izquierda y el hilo
 * completo (bidireccional, ordenado cronológicamente) a la derecha. El input
 * de respuesta envía un nuevo mensaje al contacto activo — la conversación
 * se reconstruye consultando `GET /api/messages/conversation/{otherId}`, que
 * el backend ya entrega bidireccional.
 *
 * El DTO `MessageResponseDto` devuelve campos PLANOS (`senderId`, `senderName`,
 * `receiverId`, `receiverName`) — no objetos anidados. Por eso aquí jamás se
 * lee `msg.sender.name`.
 */
export default function MessagesPage() {
  const { user } = useAuth()
  const { lastMessage } = useNotifications()
  const userId = user?.id
  const roles = user?.roles ?? []
  const isTrainerOnly = roles.includes('ROLE_TRAINER') && !roles.includes('ROLE_ADMIN')

  const [activeContactId, setActiveContactId] = useState(null)
  const [activeContactName, setActiveContactName] = useState('')
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)

  // Compose modal
  const [showCompose, setShowCompose] = useState(false)
  const [composeReceiver, setComposeReceiver] = useState('')
  const [composeContent, setComposeContent] = useState('')
  const [userSearch, setUserSearch] = useState('')
  const [composeSending, setComposeSending] = useState(false)
  const [composeError, setComposeError] = useState('')

  const { data: inbox, loading: li, error: ei, refetch: ri } = useFetch(messagesApi.getInbox)
  const { data: sent, loading: ls, refetch: rs } = useFetch(messagesApi.getSent)

  // Para TRAINER (no ADMIN) la fuente de destinatarios son sus asignados.
  // Para ADMIN/STUDENT/EMPLOYEE: lista completa de usuarios activos.
  const fetchRecipients = useMemo(
    () => (isTrainerOnly && userId
      ? () => assignmentsApi.getTrainerAssignments(userId)
      : usersApi.getActiveUsers),
    [isTrainerOnly, userId],
  )
  const { data: recipientsRaw } = useFetch(fetchRecipients, [isTrainerOnly, userId])

  const recipientUsers = useMemo(() => {
    const list = recipientsRaw ?? []
    if (!isTrainerOnly) return list
    // Endpoint /assignments/trainer/{id} devuelve campos planos.
    return list
      .filter((a) => a.isActive ?? a.active ?? true)
      .map((a) => ({ id: a.userId, name: a.userName, email: a.userEmail ?? '' }))
      .filter((u) => u.id != null)
  }, [recipientsRaw, isTrainerOnly])

  const filteredUsers = recipientUsers.filter(
    (u) => u.id !== userId && (
      !userSearch || (u.name ?? '').toLowerCase().includes(userSearch.toLowerCase())
    )
  )

  // Reconstruye la lista de contactos desde inbox+sent — uno por interlocutor.
  const contacts = useMemo(() => {
    const map = new Map()
    const upsert = (id, name, msg, deltaUnread) => {
      const existing = map.get(id) ?? { id, name, unread: 0, lastMsg: null }
      existing.unread += deltaUnread
      existing.name = name || existing.name
      const lastT = existing.lastMsg ? new Date(existing.lastMsg.sendDate).getTime() : 0
      const t = new Date(msg.sendDate).getTime()
      if (t >= lastT) existing.lastMsg = msg
      map.set(id, existing)
    }
    ;(inbox ?? []).forEach((m) => upsert(m.senderId, m.senderName, m, isUnread(m) ? 1 : 0))
    ;(sent ?? []).forEach((m) => upsert(m.receiverId, m.receiverName, m, 0))
    return [...map.values()].sort((a, b) => {
      const da = a.lastMsg ? new Date(a.lastMsg.sendDate).getTime() : 0
      const db = b.lastMsg ? new Date(b.lastMsg.sendDate).getTime() : 0
      return db - da
    })
  }, [inbox, sent])

  // Conversación con el contacto activo (bidireccional, asc por fecha).
  const fetchConv = useMemo(
    () => (activeContactId
      ? () => messagesApi.getConversation(activeContactId)
      : () => Promise.resolve([])),
    [activeContactId],
  )
  const { data: conversation, loading: lc, refetch: rc } = useFetch(fetchConv, [activeContactId])

  // Al abrir o refrescar la conversación, marca como leídos los mensajes
  // entrantes (los enviados por el contacto al usuario actual).
  useEffect(() => {
    if (!activeContactId || !conversation || conversation.length === 0) return
    const toRead = conversation.filter((m) => m.senderId === activeContactId && isUnread(m))
    if (toRead.length === 0) return
    Promise.all(toRead.map((m) => messagesApi.markMessageRead(m.id).catch(() => {})))
      .then(() => { ri(); rc() })
  }, [conversation, activeContactId, ri, rc])

  // Push STOMP entrante → refresca inbox (badge + lista de contactos). Si el
  // mensaje viene del contacto activo, refresca también la conversación.
  useEffect(() => {
    if (!lastMessage) return
    ri()
    if (activeContactId && activeContactId === lastMessage.senderId) rc()
  }, [lastMessage, ri, rc, activeContactId])

  const openContact = (c) => {
    setActiveContactId(c.id)
    setActiveContactName(c.name)
    setInput('')
  }

  const handleSend = async () => {
    if (!input.trim() || !activeContactId || sending) return
    setSending(true)
    try {
      await messagesApi.sendMessage({ receiverId: activeContactId, messageContent: input })
      setInput('')
      rc()
      rs()
    } finally {
      setSending(false)
    }
  }

  const handleStartNew = async () => {
    if (!composeReceiver || !composeContent.trim()) return
    setComposeSending(true)
    setComposeError('')
    try {
      const receiverId = Number(composeReceiver)
      await messagesApi.sendMessage({ receiverId, messageContent: composeContent })
      const target = recipientUsers.find((u) => u.id === receiverId)
      setActiveContactId(receiverId)
      setActiveContactName(target?.name ?? '')
      setShowCompose(false)
      setComposeReceiver('')
      setComposeContent('')
      setUserSearch('')
      ri(); rs()
    } catch (err) {
      setComposeError(err?.response?.data?.message ?? 'Error al enviar el mensaje.')
    } finally {
      setComposeSending(false)
    }
  }

  const loading = li || ls
  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Mensajes</h1>
        <Button onClick={() => setShowCompose(true)}>+ Nuevo mensaje</Button>
      </div>

      {ei && <Alert type="error">Error al cargar mensajes.</Alert>}

      <div
        className="messages-layout"
        style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', minHeight: '500px' }}
      >
        {/* Left: contacts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {contacts.length === 0 && (
            <EmptyState icon="💬" message="No tienes conversaciones." />
          )}
          {contacts.map((c) => {
            const active = activeContactId === c.id
            return (
              <div
                key={c.id}
                onClick={() => openContact(c)}
                style={{
                  padding: '0.875rem 1rem',
                  background: active ? 'rgba(74,222,128,.08)' : 'var(--card)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)',
                  cursor: 'pointer',
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'flex-start',
                }}
              >
                <Avatar name={c.name} size="sm" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: c.unread > 0 ? 700 : 500, fontSize: '0.9rem' }}>
                      {c.name || 'Usuario'}
                    </span>
                    {c.lastMsg && (
                      <span className="text-xs text-muted">{timeAgo(c.lastMsg.sendDate)}</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <p className="truncate text-muted text-sm" style={{ flex: 1 }}>
                      {c.lastMsg ? (c.lastMsg.senderId === userId ? 'Tú: ' : '') + (c.lastMsg.messageContent ?? '') : ''}
                    </p>
                    {c.unread > 0 && (
                      <span className="badge badge-green" style={{ flexShrink: 0 }}>{c.unread}</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Right: conversation */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {!activeContactId ? (
            <EmptyState icon="✉️" message="Selecciona un contacto para abrir la conversación." />
          ) : (
            <>
              <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Avatar name={activeContactName} size="sm" />
                <strong style={{ fontSize: '1rem' }}>{activeContactName || 'Conversación'}</strong>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem', paddingBottom: '0.5rem' }}>
                {lc && <Spinner />}
                {!lc && (conversation ?? []).length === 0 && (
                  <p className="text-muted text-sm" style={{ textAlign: 'center', marginTop: '2rem' }}>
                    Sin mensajes todavía. Escribe el primero abajo.
                  </p>
                )}
                {(conversation ?? []).map((m) => {
                  const mine = m.senderId === userId
                  return (
                    <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
                      <div className={`message-bubble ${mine ? 'sent' : 'received'}`}>
                        <p style={{ margin: 0 }}>{m.messageContent}</p>
                      </div>
                      <span className="text-xs text-muted" style={{ marginTop: '0.2rem' }}>
                        {mine ? 'Tú' : (m.senderName || 'Usuario')} · {timeAgo(m.sendDate)}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
                <input
                  className="form-control"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Escribe a ${activeContactName || 'tu contacto'}...`}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                />
                <Button onClick={handleSend} loading={sending} disabled={!input.trim()}>Enviar</Button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Compose Modal — solo para iniciar una conversación nueva. */}
      <Modal open={showCompose} onClose={() => { setShowCompose(false); setComposeError('') }} title="Nuevo mensaje">
        {composeError && <Alert type="error">{composeError}</Alert>}

        {isTrainerOnly && recipientUsers.length === 0 ? (
          <EmptyState icon="👥" message="Aún no tienes alumnos asignados." />
        ) : (
          <>
            {isTrainerOnly && (
              <p className="text-xs text-muted" style={{ marginBottom: '0.5rem' }}>
                Solo puedes escribir a tus alumnos asignados.
              </p>
            )}

            <div className="form-group">
              <label className="form-label">Buscar destinatario</label>
              <input
                className="form-control"
                placeholder="Nombre del usuario..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>

            {userSearch && filteredUsers.length > 0 && (
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', marginBottom: '1rem', maxHeight: '160px', overflowY: 'auto' }}>
                {filteredUsers.slice(0, 8).map((u) => (
                  <div
                    key={u.id}
                    onClick={() => { setComposeReceiver(String(u.id)); setUserSearch(u.name) }}
                    style={{
                      padding: '0.6rem 1rem',
                      cursor: 'pointer',
                      background: composeReceiver === String(u.id) ? 'rgba(74,222,128,.1)' : 'transparent',
                      borderBottom: '1px solid var(--border)',
                      fontSize: '0.9rem',
                    }}
                  >
                    {u.name} {u.email ? <span className="text-muted text-xs">— {u.email}</span> : null}
                  </div>
                ))}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Mensaje</label>
              <textarea
                className="form-control"
                rows={4}
                placeholder="Escribe tu mensaje..."
                value={composeContent}
                onChange={(e) => setComposeContent(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setShowCompose(false)}>Cancelar</Button>
              <Button onClick={handleStartNew} loading={composeSending} disabled={!composeReceiver || !composeContent.trim()}>
                Enviar
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
