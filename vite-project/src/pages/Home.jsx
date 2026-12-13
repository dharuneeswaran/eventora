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
    <div className="overflow-hidden bg-[#050505] text-white">
      <section className="relative isolate overflow-hidden border-b border-[#292929] bg-[radial-gradient(ellipse_at_78%_38%,rgba(229,9,20,0.2),transparent_42%),linear-gradient(130deg,#050505_0%,#101010_62%,#050505_100%)]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-[#E50914]/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
          <div>
            <p className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-[#FF1F2D]">
              <span className="h-2 w-2 rounded-full bg-[#E50914] shadow-[0_0_12px_rgba(229,9,20,0.9)]" />
              Discover · Experience · Celebrate
            </p>
            <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Make room for a little <span className="text-[#E50914]">wonder.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#A1A1AA]">
              Find local events worth looking forward to, and book your next great day out with Eventora.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/events" className="rounded-xl bg-[#E50914] px-6 py-3 font-semibold text-white shadow-[0_8px_28px_rgba(229,9,20,0.28)] transition hover:bg-[#FF1F2D] hover:shadow-[0_10px_36px_rgba(229,9,20,0.42)]">
                Browse events
              </Link>
              <Link to="/register" className="rounded-xl border border-[#292929] bg-[#101010] px-6 py-3 font-semibold text-white transition hover:border-[#E50914] hover:text-[#FF1F2D]">
                Join Eventora
              </Link>
            </div>
            <p className="mt-6 text-sm text-[#A1A1AA]">A simple way to find your people and your next experience.</p>
          </div>
          <div className="relative rounded-3xl border border-[#292929] bg-[#101010]/90 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.5)] sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute right-8 top-8 h-24 w-24 rounded-full bg-[#E50914]/20 blur-2xl" />
            <div className="relative flex min-h-64 flex-col justify-between overflow-hidden rounded-2xl border border-[#292929] bg-[#151515] p-6 sm:min-h-80 sm:p-8">
              <span className="w-fit rounded-full border border-[#292929] bg-[#101010] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF1F2D]">Your next plan starts here</span>
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-[#FF1F2D]">Good events. Great memories.</p>
                <h2 className="mt-2 text-3xl font-black leading-tight text-white sm:text-4xl">Find something you’ll love.</h2>
                <Link to="/events" className="group mt-5 inline-flex items-center gap-2 font-semibold text-[#FF1F2D] transition hover:text-white">
                  See what’s on <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#FF1F2D]">A good place to start</p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Browse by interest</h2>
          </div>
          <Link to="/events" className="font-semibold text-[#FF1F2D] transition hover:text-white">All events →</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([name, description]) => (
            <Link key={name} to={`/events?category=${encodeURIComponent(name)}`} className="group rounded-2xl border border-[#292929] bg-[#151515] p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#E50914] hover:shadow-[0_14px_36px_rgba(229,9,20,0.12)]">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#292929] bg-[#101010] font-bold text-[#FF1F2D] transition group-hover:bg-[#E50914] group-hover:text-white" aria-hidden="true">{name.slice(0, 1)}</span>
              <h3 className="mt-4 font-bold text-white">{name}</h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#FF1F2D]">Coming up</p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Upcoming events</h2>
          </div>
          <Link to="/events" className="font-semibold text-[#FF1F2D] transition hover:text-white">Explore all events →</Link>
        </div>
        {loading && <p className="mt-7 text-[#A1A1AA]">Loading upcoming events…</p>}
        {message && <p role="alert" className="mt-7 rounded-xl bg-red-50 p-4 text-red-700">{message}</p>}
        {!loading && !message && events.length === 0 && (
          <div className="mt-7 rounded-2xl border border-dashed border-[#292929] bg-[#151515] p-8 text-center">
            <p className="font-semibold text-white">No upcoming events just yet.</p>
            <p className="mt-1 text-sm text-[#A1A1AA]">Check back soon or browse all listed events.</p>
          </div>
        )}
        {events.length > 0 && (
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map(event => <EventCard key={event._id} event={event} />)}
          </div>
        )}
      </section>

      <section className="border-y border-[#292929] bg-[#101010]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ['Find your next favorite', 'Explore events across interests and discover something new nearby.'],
            ['Book with confidence', 'See the event details, ticket price and availability before you book.'],
            ['Keep plans together', 'Your bookings are easy to find and manage from one account.']
          ].map(([title, copy]) => (
            <div key={title}>
              <h3 className="font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#A1A1AA]">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
