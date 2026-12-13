import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../api'
import { useSocket } from '../context/SocketContext'
import { ArrowLeft, Ticket } from 'lucide-react'

function BookTickets() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { socket } = useSocket()
  const [result, setResult] = useState({ eventId: null, event: null, message: '' })
  const [quantityInput, setQuantityInput] = useState('1')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true

    api.get(`/events/${eventId}`)
      .then(response => {
        if (active) setResult({ eventId, event: response.data, message: '' })
      })
      .catch(error => {
        if (active) {
          setResult({
            eventId,
            event: null,
            message: error.response?.data?.message || 'Unable to load event.'
          })
        }
      })

    return () => {
      active = false
    }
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
    return () => {
      socket.emit('leave:event', eventId)
      socket.off('ticket-availability-updated', updateAvailability)
    }
  }, [socket, eventId])

  const event = result.eventId === eventId ? result.event : null
  const loadMessage = result.eventId === eventId ? result.message : ''
  const quantity = Number(quantityInput)
  const isValidQuantity = Number.isSafeInteger(quantity)
    && quantity >= 1
    && quantity <= event?.availableTickets
  const totalAmount = isValidQuantity ? event.ticketPrice * quantity : 0

  const bookTickets = (submitEvent) => {
    submitEvent.preventDefault()
    if (!isValidQuantity) {
      setMessage('Choose a whole number of tickets within the available quantity.')
      return
    }

    setLoading(true)
    setMessage('')
    api.post('/bookings', { eventId, numberOfTickets: quantity })
      .then(() => navigate('/bookings'))
      .catch(error => setMessage(error.response?.data?.message || 'Booking could not be completed.'))
      .finally(() => setLoading(false))
  }

  if (loadMessage && !event) {
    return <div className="mx-auto max-w-xl px-4 py-12"><p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{loadMessage}</p><Link to="/events" className="mt-4 inline-block font-semibold text-purple-700">Back to events</Link></div>
  }
  if (!event) return <p className="py-16 text-center text-slate-500">Loading event…</p>

  return (
    <div className="min-h-screen bg-[#050505] py-0">
      <div className="mx-auto min-h-screen w-full max-w-[816px] rounded-none border-x-0 border-b border-[#292929] bg-[#151515] px-5 pb-8 pt-7 shadow-[0_24px_40px_rgba(0,0,0,.28)] sm:min-h-[678px] sm:rounded-b-[28px] sm:border-x sm:px-12 sm:pb-10 sm:pt-6">
        <Link to={`/events/${event._id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300"><ArrowLeft size={16} />Event details</Link>
        <h1 className="mt-5 text-[38px] font-bold leading-[1.05] tracking-[-0.04em] text-white sm:text-[43px]">Book tickets</h1>
        <p className="mt-5 text-[21px] leading-7 text-slate-400">{event.category ? `${event.category} · ` : ''}{event.location}</p>

        <div className="mt-10 rounded-2xl border border-[#292929] bg-[#101010] px-6 py-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-[21px] font-bold leading-7 text-white"><Ticket size={20} className="text-violet-300" />General admission</p>
              <p className="mt-3 text-[18px] leading-6 text-slate-400">₹{event.ticketPrice} per ticket</p>
            </div>
            <p className="mt-1 text-[18px] leading-6 text-slate-400">{event.availableTickets} available</p>
          </div>
        </div>

        <form onSubmit={bookTickets}>
          <label htmlFor="ticket-quantity" className="mt-8 block text-[20px] font-bold leading-7 text-white">Number of tickets</label>
          <input
            id="ticket-quantity"
            type="number"
            min="1"
            max={event.availableTickets}
            step="1"
            required
            value={quantityInput}
            onChange={input => {
              setQuantityInput(input.target.value)
              setMessage('')
            }}
            aria-invalid={!isValidQuantity}
            aria-describedby="ticket-quantity-help"
            className="mt-4 h-[69px] w-full rounded-[18px] border-2 border-[#292929] bg-[#101010] px-5 text-[20px] text-white outline-none transition focus:border-[#E50914] focus:ring-4 focus:ring-red-600/20"
          />
          {!isValidQuantity && (
            <p id="ticket-quantity-help" className="mt-2 text-sm text-red-700">
              Enter a whole number from 1 to {event.availableTickets}.
            </p>
          )}

          <div className="mt-12 flex items-center justify-between border-t border-[#292929] pt-7">
            <p className="text-[20px] font-bold leading-7 text-white">Estimated total</p>
            <p className="text-[28px] font-bold leading-8 text-violet-300">₹{totalAmount}</p>
          </div>

          <p className="mt-7 rounded-lg border border-[#292929] border-l-4 border-l-[#E50914] bg-[#101010] px-4 py-4 text-[18px] leading-7 text-[#A1A1AA]">
            Payment is not available yet. This booking will remain pending; no payment will be taken.
          </p>
          {message && <p role="alert" className="mt-4 text-sm text-red-700">{message}</p>}
          <button
            type="submit"
            disabled={loading || event.availableTickets < 1 || !isValidQuantity}
            className="mt-12 h-[66px] w-full rounded-[16px] bg-[#E50914] px-5 text-[21px] font-bold text-white transition hover:bg-[#FF1F2D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Booking…' : event.availableTickets < 1 ? 'Sold out' : 'Confirm booking'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default BookTickets
