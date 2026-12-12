import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="border-t border-[#374151] bg-[#111827]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <Link to="/" className="font-bold text-purple-800">Eventora</Link>
        <p>Find your next experience, all in one place.</p>
        <Link to="/events" className="font-medium text-purple-700 hover:text-purple-900">Browse events</Link>
      </div>
    </footer>
  )
}

export default Footer
