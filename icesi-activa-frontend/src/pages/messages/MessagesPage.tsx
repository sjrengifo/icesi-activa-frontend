import { useState, useEffect, useMemo } from 'react'
import { useFetch } from '../../hooks/useFetch'
import {
  useInboxQuery,
  useSentQuery,
  useConversationQuery,
  useSendMessageMutation,
  useMarkMessageReadMutation,
} from '../../api/queries/messages'
import * as usersApi from '../../api/users'
import * as assignmentsApi from '../../api/assignments'
import { timeAgo } from '../../utils/formatDate'
import { useAuth } from '../../context/AuthContext'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'

interface MessageItem {
  id: number
  senderId: number
  senderName?: string
  receiverId: number
  receiverName?: string
  messageContent?: string
  sendDate: string
  readFlag?: boolean
  read?: boolean
}

interface ContactSummary {
  id: number
  name: string
  unread: number
  lastMsg: MessageItem | null
}

interface RecipientUser {
  id: number
  name: string
  email?: string
}

interface AssignmentRow {
  userId?: number
  userName?: string
  userEmail?: string
  isActive?: boolean
  active?: boolean
}

const isUnread = (m: MessageItem) => !(m.readFlag ?? m.read)

/**
 * Vitrina TanStack Query: 3 queries + 2 mutations + live updates por STOMP.
 *
 *  - `useInboxQuery`, `useSentQuery`, `useConversationQuery` reemplazan
 *    los `useFetch`. Caché compartida entre componentes.
 *  - `useSendMessageMutation` y `useMarkMessageReadMutation` invalidan
 *    `qk.messages.all()` en éxito → inbox, sent y conversation se
 *    refrescan solos sin `refetch()` manual.
 *  - El push STOMP entrante ya no requiere `useEffect(refetch)`: el
 *    `SocketBridge` invalida `qk.messages.all()`, así que cualquier
 *    query activa (incluida la conversación abierta) revalida sola.
 */
export default function MessagesPage() {
  const { user } = useAuth()
  const userId = user?.id
  const roles = user?.roles ?? []
  const isTrainerOnly = roles.includes('ROLE_TRAINER') && !roles.includes('ROLE_ADMIN')

  const [activeContactId, setActiveContactId] = useState<number | null>(null)
  const [activeContactName, setActiveContactName] = useState('')
  const [input, setInput] = useState('')

  // Compose modal
  const [showCompose, setShowCompose] = useState(false)
  const [composeReceiver, setComposeReceiver] = useState('')
  const [composeContent, setComposeContent] = useState('')
  const [userSearch, setUserSearch] = useState('')
  const [composeError, setComposeError] = useState('')

  const inboxQ = useInboxQuery()
  const sentQ = useSentQuery()
  const conversationQ = useConversationQuery(activeContactId)
  const sendMutation = useSendMessageMutation()
  const markReadMutation = useMarkMessageReadMutation()

  // Destinatarios: para TRAINER (no ADMIN) → sus asignados. Resto → todos
  // los usuarios activos. Pasa por el adapter `useFetch` (que internamente
  // delega en TanStack Query).
  const fetchRecipients = useMemo(
    () => (isTrainerOnly && userId
      ? () => assignmentsApi.getTrainerAssignments(userId)
      : usersApi.getActiveUsers),
    [isTrainerOnly, userId],
  )
  const { data: recipientsRaw } = useFetch<RecipientUser[] | AssignmentRow[]>(
    fetchRecipients,
    [isTrainerOnly, userId],
  )

  const recipientUsers: RecipientUser[] = useMemo(() => {
    const list = recipientsRaw ?? []
    if (!isTrainerOnly) return list as RecipientUser[]
    // /assignments/trainer/{id} devuelve campos planos.
    return (list as AssignmentRow[])
      .filter((a) => a.isActive ?? a.active ?? true)
      .map((a) => ({ id: a.userId as number, name: a.userName ?? '', email: a.userEmail ?? '' }))
      .filter((u) => u.id != null)
  }, [recipientsRaw, isTrainerOnly])

  const filteredUsers = recipientUsers.filter(
    (u) => u.id !== userId && (
      !userSearch || (u.name ?? '').toLowerCase().includes(userSearch.toLowerCase())
    ),
  )

  // Reconstruye la lista de contactos desde inbox+sent — uno por interlocutor.
  const contacts: ContactSummary[] = useMemo(() => {
    const inbox = (inboxQ.data as MessageItem[] | undefined) ?? []
    const sent = (sentQ.data as MessageItem[] | undefined) ?? []
    const map = new Map<number, ContactSummary>()
    const upsert = (id: number, name: string, msg: MessageItem, deltaUnread: number) => {
      const existing = map.get(id) ?? { id, name, unread: 0, lastMsg: null as MessageItem | null }
      existing.unread += deltaUnread
      existing.name = name || existing.name
      const lastT = existing.lastMsg ? new Date(existing.lastMsg.sendDate).getTime() : 0
      const t = new Date(msg.sendDate).getTime()
      if (t >= lastT) existing.lastMsg = msg
      map.set(id, existing)
    }
    inbox.forEach((m) => upsert(m.senderId, m.senderName ?? '', m, isUnread(m) ? 1 : 0))
    sent.forEach((m) => upsert(m.receiverId, m.receiverName ?? '', m, 0))
    return [...map.values()].sort((a, b) => {
      const da = a.lastMsg ? new Date(a.lastMsg.sendDate).getTime() : 0
      const db = b.lastMsg ? new Date(b.lastMsg.sendDate).getTime() : 0
      return db - da
    })
  }, [inboxQ.data, sentQ.data])

  // Al abrir o refrescar la conversación, marca como leídos los mensajes
  // entrantes (los enviados por el contacto al usuario actual). La mutación
  // invalida la familia → inbox/badge se actualizan solos.
  useEffect(() => {
    if (!activeContactId) return
    const conv = (conversationQ.data as MessageItem[] | undefined) ?? []
    const toRead = conv.filter((m) => m.senderId === activeContactId && isUnread(m))
    if (toRead.length === 0) return
    toRead.forEach((m) => { markReadMutation.mutate(m.id) })
  }, [conversationQ.data, activeContactId, markReadMutation])

  const openContact = (c: ContactSummary) => {
    setActiveContactId(c.id)
    setActiveContactName(c.name)
    setInput('')
  }

  const handleSend = async () => {
    if (!input.trim() || !activeContactId || sendMutation.isPending) return
    try {
      await sendMutation.mutateAsync({
        receiverId: activeContactId,
        messageContent: input,
      })
      setInput('')
    } catch {
      // El error de red lo absorbe la query; el campo no se limpia.
    }
  }

  const handleStartNew = async () => {
    if (!composeReceiver || !composeContent.trim()) return
    setComposeError('')
    try {
      const receiverId = Number(composeReceiver)
      await sendMutation.mutateAsync({ receiverId, messageContent: composeContent })
      const target = recipientUsers.find((u) => u.id === receiverId)
      setActiveContactId(receiverId)
      setActiveContactName(target?.name ?? '')
      setShowCompose(false)
      setComposeReceiver('')
      setComposeContent('')
      setUserSearch('')
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } }
      setComposeError(e?.response?.data?.message ?? 'Error al enviar el mensaje.')
    }
  }

  const loading = inboxQ.isPending || sentQ.isPending
  if (loading) return <div className="page"><Spinner /></div>

  const conversation = (conversationQ.data as MessageItem[] | undefined) ?? []

  return (
    <div className="page">
      <div className="page-header">
        <h1>Mensajes</h1>
        <Button onClick={() => setShowCompose(true)}>+ Nuevo mensaje</Button>
      </div>

      {inboxQ.isError && <Alert type="error">Error al cargar mensajes.</Alert>}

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
                {conversationQ.isPending && <Spinner />}
                {!conversationQ.isPending && conversation.length === 0 && (
                  <p className="text-muted text-sm" style={{ textAlign: 'center', marginTop: '2rem' }}>
                    Sin mensajes todavía. Escribe el primero abajo.
                  </p>
                )}
                {conversation.map((m) => {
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
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void handleSend() } }}
                />
                <Button onClick={handleSend} loading={sendMutation.isPending} disabled={!input.trim()}>Enviar</Button>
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
              <Button onClick={handleStartNew} loading={sendMutation.isPending} disabled={!composeReceiver || !composeContent.trim()}>
                Enviar
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
