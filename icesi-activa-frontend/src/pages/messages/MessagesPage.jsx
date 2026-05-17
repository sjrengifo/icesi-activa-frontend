import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as messagesApi from '../../api/messages'
import { useAuth } from '../../context/AuthContext'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'

export default function MessagesPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('inbox')
  const [selectedMsg, setSelectedMsg] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)

  const { data: inbox, loading: li, error: ei, refetch: ri } = useFetch(messagesApi.getInbox)
  const { data: sent, loading: ls } = useFetch(messagesApi.getSent)

  const messages = activeTab === 'inbox' ? (inbox ?? []) : (sent ?? [])
  const loading = li || ls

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

  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page">
      <div className="page-header"><h1>Mensajes</h1></div>

      {ei && <Alert type="error">Error al cargar mensajes.</Alert>}

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', minHeight: '500px' }}>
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
                      {isUnread && <div className="unread-dot" />}
                    </div>
                    <p className="truncate text-muted text-sm">{msg.content ?? msg.messageContent ?? ''}</p>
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
                <div className={`message-bubble ${selectedMsg.sender?.id === user?.id ? 'sent' : 'received'}`}>
                  <p>{selectedMsg.content ?? selectedMsg.messageContent}</p>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                    {selectedMsg.sendDate ? new Date(selectedMsg.sendDate).toLocaleString('es-CO') : ''}
                  </div>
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
    </div>
  )
}
