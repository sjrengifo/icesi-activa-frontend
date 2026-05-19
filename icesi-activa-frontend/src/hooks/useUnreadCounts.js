import { useState, useEffect } from 'react'
import * as messagesApi from '../api/messages'
import * as notifApi from '../api/notifications'

/**
 * Polls unread counts for messages and notifications every 60 seconds.
 * @returns {{ msgCount: number, notifCount: number }}
 */
export function useUnreadCounts() {
  const [msgCount, setMsgCount] = useState(0)
  const [notifCount, setNotifCount] = useState(0)

  useEffect(() => {
    const fetchCounts = () => {
      Promise.all([
        messagesApi.getUnreadCount().catch(() => 0),
        notifApi.getUnreadCount().catch(() => 0),
      ]).then(([m, n]) => {
        setMsgCount(typeof m === 'number' ? m : (m?.count ?? 0))
        setNotifCount(typeof n === 'number' ? n : (n?.count ?? 0))
      })
    }

    fetchCounts()
    const id = setInterval(fetchCounts, 60_000)
    return () => clearInterval(id)
  }, [])

  return { msgCount, notifCount }
}
