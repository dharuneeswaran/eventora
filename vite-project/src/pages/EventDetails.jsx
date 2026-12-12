import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api'
import { useSocket } from '../context/SocketContext'

function EventDetails() {
  const { eventId } = useParams()
  const { socket } = useSocket()
  const [result, setResult] = useState({ eventId: null, event: null, message: '' })

  useEffect(() => {
    api.get(`/events/${eventId}`)
      .then(response => setResult({ eventId, event: response.data, message: '' }))
      .catch(error => setResult({
        eventId,
        event: null,
        message: error.response?.data?.message || 'Unable to load event.'
      }))
  }, [eventId])

  useEffect(() => {
    if (!socket || !eventId) return undefined

    socket.emit('join:event', eventId, () => {})
    const updateAvailability = payload => {
      if (payload.eventId !== eventId) return
      setResult(current => {
        if (!current.event) return current
        return {
          ...current,
          event: { ...current.event, availableTickets: payload.availableTickets }
        }
      })
    }

    socket.on('ticket-availability-updated', updateAvailability)
    socket.on('event-updated', event => {
      if (String(event._id) === eventId) {
        setResult(current => ({ ...current, event }))
      }
    })

    return () => {
      socket.emit('leave:event', eventId)
      socket.off('ticket-availability-updated', updateAvailability)
      socket.off('event-updated')
    }
  }, [socket, eventId])

  const event = result.eventId === eventId ? result.event : null
  const message = result.eventId === eventId ? result.message : ''

  if (message) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><p role="alert" className="rounded-xl bg-red-50 p-5 text-red-700">{message}</p><Link to="/events" className="mt-5 inline-block font-semibold text-purple-700">Back to events</Link></div>
  }
  if (!event) return <p className="px-4 py-16 text-center text-slate-500">Loading event…</p>

  const eventDate = new Date(event.date)
  const dateLabel = Number.isNaN(eventDate.getTime()) ? 'Date to be announced' : eventDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-purple-700 hover:text-purple-900">← Back to events</Link>
      <div className="mt-5 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        {event.image ? (
          <img src={event.image} alt={event.title} className="h-64 w-full object-cover sm:h-96" />
        ) : (
          <div className="grid h-64 place-items-center bg-purple-50 text-6xl font-bold text-purple-200 sm:h-96" aria-hidden="true">{event.category?.slice(0, 1) || 'E'}</div>
        )}
        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_300px]">
          <div>
            <span className="rounded-full bg-purple-50 px-3 py-1 text-sm font-semibold text-purple-800">{event.category}</span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{event.title}</h1>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              <span>{dateLabel}</span>
              <span>{event.time}</span>
              <span>{event.location}</span>
            </div>
            <section className="mt-8">
              <h2 className="text-lg font-bold text-slate-900">About this event</h2>
              <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{event.description}</p>
            </section>
          </div>
          <aside className="h-fit rounded-2xl border border-purple-100 bg-purple-50/60 p-5">
            <p className="text-sm font-medium text-slate-600">Ticket price</p>
            <p className="mt-1 text-3xl font-bold text-purple-800">₹{event.ticketPrice}</p>
            <p className="mt-4 text-sm text-slate-600">{event.availableTickets} tickets available</p>
            {event.availableTickets > 0 ? (
              <Link to={`/book-tickets/${event._id}`} className="mt-5 block rounded-xl bg-purple-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-purple-800">Book tickets</Link>
            ) : (
              <p className="mt-5 rounded-xl bg-white px-4 py-3 text-center font-semibold text-slate-600">Sold out</p>
            )}
            <p className="mt-3 text-center text-xs leading-5 text-slate-500">Review your booking details before confirming.</p>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default EventDetails
