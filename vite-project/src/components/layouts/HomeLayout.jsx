import { Outlet } from 'react-router-dom'
import Navbar from '../../Navbar'
import Footer from '../Footer'

function HomeLayout() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#111827]">
        <Outlet />
      </main>

      <Footer />
    </>
  )
}

export default HomeLayout