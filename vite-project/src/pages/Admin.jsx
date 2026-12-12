import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import api from '../api'
import { useSocket } from '../context/SocketContext'

function Admin() {
  const location = useLocation()
  const { socket } = useSocket()
  const [stats, setStats] = useState(null)
  const [events, setEvents] = useState([])
  const [bookings, setBookings] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [notice] = useState(location.state?.message || '')

  const loadDashboard = useCallback(() => {
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/events'),
      api.get('/admin/bookings')
    ])
      .then(([statsResponse, eventsResponse, bookingsResponse]) => {
        setStats(statsResponse.data)
        setEvents(eventsResponse.data)
        setBookings(bookingsResponse.data)
        setMessage('')
      })
      .catch(error => setMessage(error.response?.data?.message || 'Unable to load dashboard data.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  useEffect(() => {
    if (!socket) return undefined

    const refreshDashboard = () => loadDashboard()
    socket.on('booking-created', refreshDashboard)
    socket.on('admin-booking-status-updated', refreshDashboard)

    return () => {
      socket.off('booking-created', refreshDashboard)
      socket.off('admin-booking-status-updated', refreshDashboard)
    }
  }, [socket, loadDashboard])

  const deleteEvent = id => {
    if (!window.confirm('Delete this event? This cannot be undone.')) return
    setBusyId(id)
    setMessage('')
    api.delete(`/events/${id}`)
      .then(loadDashboard)
      .catch(error => setMessage(error.response?.data?.message || 'Unable to delete event.'))
      .finally(() => setBusyId(null))
  }

  const cancelBooking = id => {
    if (!window.confirm('Cancel this pending booking and return the tickets to inventory?')) return
    setBusyId(id)
    setMessage('')
    api.delete(`/admin/bookings/${id}`)
      .then(loadDashboard)
      .catch(error => setMessage(error.response?.data?.message || 'Unable to cancel booking.'))
      .finally(() => setBusyId(null))
  }

  const statCards = stats ? [
    ['Total users', stats.totalUsers],
    ['Total events', stats.totalEvents],
    ['Total bookings', stats.totalBookings],
    ['Paid bookings', stats.paidBookings]
  ] : []

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-purple-700">Eventora management</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Admin dashboard</h1>
          <p className="mt-2 text-slate-600">Manage events and review recent bookings.</p>
        </div>
        <Link to="/create-event" className="rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800">+ Create event</Link>
      </div>

      {message && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{message}</p>}
      {notice && <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-700">{notice}</p>}
      {loading && <p className="py-8 text-slate-500">Loading dashboard…</p>}

      {stats && (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map(([title, value]) => (
            <article key={title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">{title}</p>
              <p className="mt-2 text-3xl font-bold text-purple-800">{value}</p>
            </article>
          ))}
        </div>
      )}

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Events</h2>
            <p className="mt-1 text-sm text-slate-500">Create, edit or remove events.</p>
          </div>
          <span className="rounded-full bg-purple-50 px-3 py-1 text-sm font-semibold text-purple-800">{events.length} total</span>
        </div>
        {events.length === 0 && !loading ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No events have been created yet.</div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-5 py-3">Event</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Tickets left</th><th className="px-5 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map(event => (
                    <tr key={event._id}>
                      <td className="px-5 py-4"><p className="font-semibold text-slate-900">{event.title}</p><p className="mt-1 text-xs text-slate-500">{event.location}</p></td>
                      <td className="px-5 py-4 text-slate-600">{event.category}</td>
                      <td className="px-5 py-4 text-slate-600">{event.availableTickets}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link to={`/edit-event/${event._id}`} className="rounded-lg border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:border-purple-200 hover:text-purple-800">Edit</Link>
                          <button type="button" disabled={busyId === event._id} onClick={() => deleteEvent(event._id)} className="rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">{busyId === event._id ? 'Working…' : 'Delete'}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">Recent bookings</h2>
          <p className="mt-1 text-sm text-slate-500">Pending bookings can be cancelled by an administrator.</p>
        </div>
        {bookings.length === 0 && !loading ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No bookings to show.</div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Event</th><th className="px-5 py-3">Tickets</th><th className="px-5 py-3">Payment</th><th className="px-5 py-3">Booking</th><th className="px-5 py-3 text-right">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.slice(0, 10).map(booking => (
                    <tr key={booking._id}>
                      <td className="px-5 py-4"><p className="font-semibold text-slate-900">{booking.userId?.name || 'User unavailable'}</p><p className="mt-1 text-xs text-slate-500">{booking.userId?.email}</p></td>
                      <td className="px-5 py-4 text-slate-700">{booking.eventId?.title || 'Event unavailable'}</td>
                      <td className="px-5 py-4 text-slate-600">{booking.numberOfTickets}</td>
                      <td className="px-5 py-4 capitalize text-slate-600">{booking.paymentStatus}</td>
                      <td className="px-5 py-4 capitalize text-slate-600">{booking.bookingStatus}</td>
                      <td className="px-5 py-4 text-right">
                        {booking.bookingStatus === 'pending' ? (
                          <button type="button" disabled={busyId === booking._id} onClick={() => cancelBooking(booking._id)} className="rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">{busyId === booking._id ? 'Working…' : 'Cancel'}</button>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default Admin
