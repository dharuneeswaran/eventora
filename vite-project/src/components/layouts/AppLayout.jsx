import { Outlet } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import Navbar from '../../Navbar'
import Footer from '../Footer'

function AppLayout() {
  const { pathname } = useLocation()
  const isBookingPage = pathname.startsWith('/book-tickets/')

  return (
    <div className="flex min-h-screen flex-col">
      {!isBookingPage && <Navbar />}
      <main className="flex-1 bg-[#050505]">
        <Outlet />
      </main>
      {!isBookingPage && <Footer />}
    </div>
  )
}

export default AppLayout
