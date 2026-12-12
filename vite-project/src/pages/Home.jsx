import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EventCard from '../components/EventCard'
import api from '../api'

const categories = [
  ['Music', 'Live shows and festivals'],
  ['Technology', 'Ideas shaping tomorrow'],
  ['Education', 'Learn something new'],
  ['Cultural', 'Art, food and community']
]

function Home() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.get('/events')
      .then(({ data }) => {
        const upcoming = data
          .filter(event => new Date(event.date).getTime() >= Date.now())
          .sort((a, b) => new Date(a.date) - new Date(b.date))
        setEvents(upcoming.slice(0, 3))
      })
      .catch(error => setMessage(error.response?.data?.message || 'Upcoming events could not be loaded.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.16em] text-purple-700">Discover · Experience · Celebrate</p>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Make room for a little <span className="text-purple-700">wonder.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Find local events worth looking forward to, and book your next great day out with Eventora.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/events" className="rounded-xl bg-purple-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-purple-800">
                Browse events
              </Link>
              <Link to="/register" className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:border-purple-200 hover:text-purple-800">
                Join Eventora
              </Link>
            </div>
            <p className="mt-6 text-sm text-slate-500">A simple way to find your people and your next experience.</p>
          </div>
          <div className="rounded-3xl bg-purple-50 p-5 sm:p-8">
            <div className="flex min-h-64 flex-col justify-between rounded-2xl border border-purple-100 bg-white p-6 shadow-sm sm:min-h-80 sm:p-8">
              <span className="w-fit rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-800">Your next plan starts here</span>
              <div>
                <p className="text-sm font-semibold text-purple-700">Good events. Great memories.</p>
                <h2 className="mt-2 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">Find something you’ll love.</h2>
                <Link to="/events" className="mt-5 inline-flex items-center gap-2 font-semibold text-purple-800 hover:text-purple-950">
                  See what’s on <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-purple-700">A good place to start</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Browse by interest</h2>
          </div>
          <Link to="/events" className="font-semibold text-purple-700 hover:text-purple-900">All events →</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([name, description]) => (
            <Link key={name} to={`/events?category=${encodeURIComponent(name)}`} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-purple-200 hover:shadow-md">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-purple-50 font-bold text-purple-800" aria-hidden="true">{name.slice(0, 1)}</span>
              <h3 className="mt-4 font-bold text-slate-900">{name}</h3>
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-purple-700">Coming up</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Upcoming events</h2>
          </div>
          <Link to="/events" className="font-semibold text-purple-700 hover:text-purple-900">Explore all events →</Link>
        </div>
        {loading && <p className="mt-7 text-slate-500">Loading upcoming events…</p>}
        {message && <p role="alert" className="mt-7 rounded-xl bg-red-50 p-4 text-red-700">{message}</p>}
        {!loading && !message && events.length === 0 && (
          <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-800">No upcoming events just yet.</p>
            <p className="mt-1 text-sm text-slate-500">Check back soon or browse all listed events.</p>
          </div>
        )}
        {events.length > 0 && (
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map(event => <EventCard key={event._id} event={event} />)}
          </div>
        )}
      </section>

      <section className="border-y border-purple-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ['Find your next favorite', 'Explore events across interests and discover something new nearby.'],
            ['Book with confidence', 'See the event details, ticket price and availability before you book.'],
            ['Keep plans together', 'Your bookings are easy to find and manage from one account.']
          ].map(([title, copy]) => (
            <div key={title}>
              <h3 className="font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
