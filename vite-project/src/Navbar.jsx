import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from './AuthContext'
import NotificationBell from './components/NotificationBell'
import WorkspaceSwitcher from './components/WorkspaceSwitcher'
import { CalendarDays, LayoutDashboard, LogIn, LogOut, Menu, TicketCheck, UserPlus, X } from 'lucide-react'

const linkClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-violet-500/15 text-violet-300'
      : 'text-slate-400 hover:bg-white/5 hover:text-violet-300'
  }`

function Navbar() {
  const { token, user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-30 border-b border-[#374151] bg-[#111827]/95 shadow-[0_12px_32px_rgba(0,0,0,.18)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-violet-400/20 bg-violet-500 text-sm text-white shadow-lg shadow-violet-950/30"><CalendarDays size={20} /></span>
          <span>Eventora</span>
        </Link>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-[#374151] text-slate-300 md:hidden"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen(open => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div id="primary-navigation" className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-1 border-b border-[#374151] bg-[#111827] p-4 shadow-lg md:static md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:p-0 md:shadow-none`}>
          <NavLink to="/" onClick={closeMenu} className={linkClass}>Home</NavLink>
          <NavLink to="/events" onClick={closeMenu} className={linkClass}><TicketCheck size={16} />Explore events</NavLink>
          {token ? (
            <>
              <NavLink to="/bookings" onClick={closeMenu} className={linkClass}>My bookings</NavLink>
              <NavLink to="/workspace" onClick={closeMenu} className={linkClass}>Workspace</NavLink>
              <WorkspaceSwitcher />
              <NotificationBell />
              {user?.role === 'admin' && <NavLink to="/admin" onClick={closeMenu} className={linkClass}><LayoutDashboard size={16} />Dashboard</NavLink>}
              <button
                type="button"
                onClick={() => { logout(); closeMenu() }}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-violet-300 hover:bg-white/5"
              >
                <LogOut size={16} />Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenu} className={linkClass}><LogIn size={16} />Log in</NavLink>
              <Link to="/register" onClick={closeMenu} className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-500 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-violet-600">
                <UserPlus size={16} />Create account
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
