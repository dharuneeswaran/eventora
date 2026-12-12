import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EventCard from '../components/EventCard'
import api from '../api'

function ViewEvents() {
  const [searchParams] = useSearchParams()
  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(searchParams.get('category') || 'All')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.get('/events')
      .then(response => setEvents(response.data))
      .catch(error => setMessage(error.response?.data?.message || 'Unable to load events. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  const categories = useMemo(
    () => ['All', ...new Set(events.map(event => event.category).filter(Boolean))],
    [events]
  )
  const filteredEvents = events.filter(event => {
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || [event.title, event.category, event.location]
      .some(value => value?.toLowerCase().includes(query))
    return matchesSearch && (category === 'All' || event.category === category)
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-purple-50 p-6 sm:p-9">
        <p className="text-sm font-bold uppercase tracking-wider text-purple-700">Find your next experience</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">Explore events</h1>
            <p className="mt-2 text-slate-600">Search by event, category or location.</p>
          </div>
          <span className="text-sm font-medium text-slate-500">{filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}</span>
        </div>
        <label htmlFor="event-search" className="sr-only">Search events</label>
        <input
          id="event-search"
          type="search"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Search events, categories or locations"
          className="mt-6 w-full rounded-xl border border-purple-100 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
        />
      </div>

      <div className="mt-7 flex flex-wrap gap-2" aria-label="Filter by category">
        {categories.map(item => (
          <button
            type="button"
            key={item}
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              category === item ? 'bg-purple-700 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-purple-200 hover:text-purple-800'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && <p className="py-12 text-center text-slate-500">Loading events…</p>}
      {message && <p role="alert" className="mt-7 rounded-xl bg-red-50 p-4 text-red-700">{message}</p>}
      {!loading && !message && filteredEvents.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">No matching events found</h2>
          <p className="mt-1 text-sm text-slate-500">Try another search or choose a different category.</p>
        </div>
      )}
      {!loading && !message && filteredEvents.length > 0 && (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map(event => <EventCard key={event._id} event={event} />)}
        </div>
      )}
    </div>
  )
}

export default ViewEvents
