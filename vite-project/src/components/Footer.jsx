import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="border-t border-[#292929] bg-[#050505]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <Link to="/" className="font-bold text-[#FF1F2D]">Eventora</Link>
        <p>Find your next experience, all in one place.</p>
        <Link to="/events" className="font-medium text-[#FF1F2D] hover:text-white">Browse events</Link>
      </div>
    </footer>
  )
}

export default Footer
