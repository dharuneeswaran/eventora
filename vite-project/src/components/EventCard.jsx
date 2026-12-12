import { Link } from 'react-router-dom'
import { CalendarDays, MapPin, Ticket } from 'lucide-react'

function EventCard({ event }) {
  const eventDate = new Date(event.date)
  const dateLabel = Number.isNaN(eventDate.getTime())
    ? 'Date to be announced'
    : eventDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#374151] bg-[#1F2937] shadow-[0_18px_45px_rgba(0,0,0,.18)] transition hover:-translate-y-1 hover:border-violet-500/40">
      {event.image ? (
        <img src={event.image} alt={event.title} className="h-48 w-full object-cover" loading="lazy" />
      ) : (
        <div className="grid h-48 place-items-center bg-violet-500/10 text-5xl font-bold text-violet-300" aria-hidden="true">
          {event.category?.slice(0, 1) || 'E'}
        </div>
      )}
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
            {event.category}
          </span>
          <span className="inline-flex items-center gap-1 text-sm text-slate-400"><CalendarDays size={14} />{dateLabel}</span>
        </div>
        <h3 className="mt-4 line-clamp-1 text-lg font-bold text-white">{event.title}</h3>
        <p className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-sm text-slate-400"><MapPin size={14} />{event.location}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="font-bold text-violet-300">₹{event.ticketPrice}</p>
            <p className="inline-flex items-center gap-1 text-xs text-slate-400"><Ticket size={12} />{event.availableTickets} tickets left</p>
          </div>
          <Link to={`/events/${event._id}`} className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-600">
            Details
          </Link>
        </div>
      </div>
    </article>
  )
}

export default EventCard
