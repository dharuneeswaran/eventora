import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

const badgeClass = status => {
  if (status === 'paid' || status === 'confirmed') return 'bg-green-50 text-green-700'
  if (status === 'cancelled' || status === 'failed') return 'bg-red-50 text-red-700'
  return 'bg-amber-50 text-amber-700'
}

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyBooking, setBusyBooking] = useState(null)

  const loadBookings = useCallback(() => {
    api.get('/bookings')
      .then(response => {
        setBookings(response.data)
        setMessage('')
      })
      .catch(error => setMessage(error.response?.data?.message || 'Unable to load bookings.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  const cancelBooking = id => {
    if (!window.confirm('Cancel this pending booking?')) return

    setBusyBooking(id)
    setMessage('')
    api.delete(`/bookings/${id}`)
      .then(() => loadBookings())
      .catch(error => setMessage(error.response?.data?.message || 'Cancellation failed.'))
      .finally(() => setBusyBooking(null))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-purple-700">Your plans</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">My bookings</h1>
        <p className="mt-2 text-slate-600">A quick overview of the events you have booked.</p>
      </div>

      {message && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{message}</p>}
      {loading && <p className="py-12 text-center text-slate-500">Loading your bookings…</p>}
      {!loading && !message && bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">No bookings yet</h2>
          <p className="mt-1 text-sm text-slate-500">Your next great experience is waiting to be found.</p>
          <Link to="/events" className="mt-5 inline-block rounded-lg bg-purple-700 px-5 py-2.5 font-semibold text-white hover:bg-purple-800">Browse events</Link>
        </div>
      )}
      {!loading && bookings.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {bookings.map(booking => (
            <article key={booking._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{booking.eventId?.title || 'Event unavailable'}</h2>
                  <p className="mt-1 text-sm text-slate-500">{booking.eventId?.location || 'Location unavailable'}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeClass(booking.bookingStatus)}`}>{booking.bookingStatus}</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
                <div><p className="text-slate-500">Tickets</p><p className="mt-1 font-semibold text-slate-900">{booking.numberOfTickets}</p></div>
                <div><p className="text-slate-500">Total</p><p className="mt-1 font-semibold text-slate-900">₹{booking.totalAmount}</p></div>
                <div className="col-span-2 flex items-center justify-between border-t border-slate-200 pt-3">
                  <p className="text-slate-500">Payment status</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeClass(booking.paymentStatus)}`}>{booking.paymentStatus}</span>
                </div>
              </div>
              {booking.paymentStatus === 'pending' && booking.bookingStatus === 'pending' && (
                <p className="mt-4 text-xs leading-5 text-slate-500">Online payment is not available yet. No payment has been taken for this booking.</p>
              )}
              {booking.bookingStatus === 'pending' && (
                <button
                  type="button"
                  disabled={busyBooking === booking._id}
                  onClick={() => cancelBooking(booking._id)}
                  className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {busyBooking === booking._id ? 'Cancelling…' : 'Cancel booking'}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyBookings
