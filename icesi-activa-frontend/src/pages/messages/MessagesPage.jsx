import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as messagesApi from '../../api/messages'
import * as usersApi from '../../api/users'
import { timeAgo } from '../../utils/formatDate'
import { useAuth } from '../../context/AuthContext'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'

export default function MessagesPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('inbox')
  const [selectedMsg, setSelectedMsg] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)

  // Compose state
  const [showCompose, setShowCompose] = useState(false)
  const [composeReceiver, setComposeReceiver] = useState('')
  const [composeContent, setComposeContent] = useState('')
  const [userSearch, setUserSearch] = useState('')
  const [composeSending, setComposeSending] = useState(false)
  const [composeError, setComposeError] = useState('')

  const { data: inbox, loading: li, error: ei, refetch: ri } = useFetch(messagesApi.getInbox)
  const { data: sent, loading: ls, refetch: rs } = useFetch(messagesApi.getSent)
  const { data: allUsers } = useFetch(usersApi.getActiveUsers)

  const messages = activeTab === 'inbox' ? (inbox ?? []) : (sent ?? [])
  const loading = li || ls

  const filteredUsers = (allUsers ?? []).filter(
    (u) => u.id !== user?.id && (
      !userSearch || (u.name ?? '').toLowerCase().includes(userSearch.toLowerCase())
    )
  )

  const handleSelectMessage = async (msg) => {
    setSelectedMsg(msg)
    setReplyText('')
    if (activeTab === 'inbox' && !msg.readFlag && !msg.read) {
      await messagesApi.markMessageRead(msg.id).catch(() => {})
      ri()
    }
  }

  const handleReply = async () => {
    if (!replyText.trim() || !selectedMsg) return
    setSending(true)
    try {
      await messagesApi.replyToMessage(selectedMsg.id, replyText)
      setReplyText('')
      ri()
    } finally {
      setSending(false)
    }
  }

  const handleSendNew = async () => {
    if (!composeReceiver || !composeContent.trim()) return
    setComposeSending(true)
    setComposeError('')
    try {
      await messagesApi.sendMessage({ receiverId: Number(composeReceiver), messageContent: composeContent })
      setShowCompose(false)
      setComposeReceiver('')
      setComposeContent('')
      setUserSearch('')
      setActiveTab('sent')
      rs()
    } catch (err) {
      setComposeError(err?.response?.data?.message ?? 'Error al enviar el mensaje.')
    } finally {
      setComposeSending(false)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Mensajes</h1>
        <Button onClick={() => setShowCompose(true)}>+ Nuevo mensaje</Button>
      </div>

      {ei && <Alert type="error">Error al cargar mensajes.</Alert>}

      <div className="messages-layout" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', minHeight: '500px' }}>
        {/* Left: list */}
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            {['inbox', 'sent'].map((tab) => (
              <button
                key={tab}
                className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => { setActiveTab(tab); setSelectedMsg(null) }}
              >
                {tab === 'inbox' ? '📥 Recibidos' : '📤 Enviados'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {messages.length === 0 && <EmptyState icon="💬" message="No hay mensajes." />}
            {messages.map((msg) => {
              const other = activeTab === 'inbox' ? msg.sender : msg.receiver
              const isUnread = activeTab === 'inbox' && !(msg.readFlag ?? msg.read)
              return (
                <div
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg)}
                  style={{
                    padding: '0.875rem 1rem',
                    background: selectedMsg?.id === msg.id ? 'rgba(74,222,128,.08)' : 'var(--card)',
                    border: `1px solid ${selectedMsg?.id === msg.id ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    cursor: 'pointer',
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'flex-start',
                  }}
                >
                  <Avatar name={other?.name ?? ''} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: isUnread ? 700 : 400, fontSize: '0.9rem' }}>{other?.name ?? 'Usuario'}</span>
                      <span className="text-xs text-muted">{timeAgo(msg.sendDate)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <p className="truncate text-muted text-sm" style={{ flex: 1 }}>{msg.content ?? msg.messageContent ?? ''}</p>
                      {isUnread && <div className="unread-dot" style={{ marginLeft: '0.5rem', flexShrink: 0 }} />}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right: conversation */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          {!selectedMsg ? (
            <EmptyState icon="✉️" message="Selecciona un mensaje para verlo." />
          ) : (
            <>
              <div style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
                  {activeTab === 'inbox'
                    ? `De: ${selectedMsg.sender?.name ?? 'Desconocido'}`
                    : `Para: ${selectedMsg.receiver?.name ?? 'Desconocido'}`}
                  {' — '}{timeAgo(selectedMsg.sendDate)}
                </div>
                <div className={`message-bubble ${selectedMsg.sender?.id === user?.id ? 'sent' : 'received'}`}>
                  <p>{selectedMsg.content ?? selectedMsg.messageContent}</p>
                </div>
              </div>
              {activeTab === 'inbox' && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <input
                    className="form-control"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Escribe una respuesta..."
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleReply() } }}
                  />
                  <Button onClick={handleReply} loading={sending} disabled={!replyText.trim()}>Enviar</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      <Modal open={showCompose} onClose={() => { setShowCompose(false); setComposeError('') }} title="Nuevo mensaje">
        {composeError && <Alert type="error" style={{ marginBottom: '1rem' }}>{composeError}</Alert>}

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
                {u.name} <span className="text-muted text-xs">— {u.email}</span>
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
          <Button onClick={handleSendNew} loading={composeSending} disabled={!composeReceiver || !composeContent.trim()}>
            Enviar
          </Button>
        </div>
      </Modal>
    </div>
  )
}
