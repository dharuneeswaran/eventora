import { useEffect, useRef, useState } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'
import { useSocket } from '../context/SocketContext'
import { Bell } from 'lucide-react'

function NotificationBell() {
  const { token } = useAuth()
  const { socket } = useSocket()
  const [notifications, setNotifications] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!token) {
      setNotifications([])
      return undefined
    }

    setLoading(true)
    api.get('/workspaces/notifications')
      .then(response => setNotifications(response.data))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false))
  }, [token])

  useEffect(() => {
    if (!socket) return undefined

    const addNotification = notification => {
      setNotifications(current => [{
        ...notification,
        _id: notification._id || `${Date.now()}-${Math.random()}`,
        unread: true,
        createdAt: notification.createdAt || new Date().toISOString()
      }, ...current].slice(0, 30))
    }

    socket.on('notification', addNotification)
    socket.on('booking-created', addNotification)
    socket.on('booking-status-updated', addNotification)
    socket.on('workspace-event-created', addNotification)
    socket.on('workspace-event-updated', addNotification)
    socket.on('workspace-booking-created', addNotification)

    return () => {
      socket.off('notification', addNotification)
      socket.off('booking-created', addNotification)
      socket.off('booking-status-updated', addNotification)
      socket.off('workspace-event-created', addNotification)
      socket.off('workspace-event-updated', addNotification)
      socket.off('workspace-booking-created', addNotification)
    }
  }, [socket])

  useEffect(() => {
    const closeOnOutsideClick = event => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [])

  if (!token) return null

  const unreadCount = notifications.filter(notification => notification.unread).length

  const markRead = async () => {
    setNotifications(current => current.map(notification => ({ ...notification, unread: false })))
    try {
      await api.put('/workspaces/notifications/read')
    } catch {
      // The visual state remains responsive if the read request fails.
    }
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => { setOpen(current => !current); if (!open) markRead() }}
        className="relative grid h-10 w-10 place-items-center rounded-lg border border-[#374151] bg-[#1F2937] text-slate-300 transition hover:border-violet-500/40 hover:text-violet-300"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
      >
        <Bell size={18} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(350px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[#374151] bg-[#1F2937] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#374151] px-4 py-3">
            <p className="inline-flex items-center gap-2 font-bold text-white"><Bell size={16} />Notifications</p>
            {unreadCount > 0 && <span className="text-xs font-semibold text-purple-700">{unreadCount} unread</span>}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">Loading notifications...</p>
            ) : notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-500">No notifications yet.</p>
            ) : notifications.map(notification => (
              <article key={notification._id} className="border-b border-slate-100 px-4 py-3 last:border-0">
                <p className="text-sm font-semibold text-slate-900">{notification.title || notification.type || 'Eventora update'}</p>
                <p className="mt-1 text-sm text-slate-600">{notification.message || 'A new update is available.'}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
