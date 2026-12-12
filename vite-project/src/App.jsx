import { Routes, Route, Navigate } from 'react-router-dom'

import HomeLayout from './components/layouts/HomeLayout'
import PublicLayout from './components/layouts/PublicLayout'
import AppLayout from './components/layouts/AppLayout'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ViewEvents from './pages/ViewEvents'
import MyBookings from './pages/MyBookings'
import CreateEvent from './pages/CreateEvent'
import Admin from './pages/Admin'
import EventDetails from './pages/EventDetails'
import BookTickets from './pages/BookTickets'
import Payment from './pages/Payment'
import Workspace from './pages/Workspace'

import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route path="*" element={<Navigate to="/" replace />} />

      {/* Home Layout */}
      <Route element={<HomeLayout />}>
        <Route path="/" element={<Home />} />
      </Route>

      {/* Public Layout */}
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/events" element={<ViewEvents />} />
        <Route path="/events/:eventId" element={<EventDetails />} />
      </Route>

      {/* Protected App Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/book-tickets/:eventId" element={<BookTickets />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/workspace" element={<Workspace />} />
        </Route>
      </Route>

      {/* Admin-only pages */}
      <Route element={<ProtectedRoute adminOnly />}>
        <Route element={<AppLayout />}>
          <Route path="/create-event" element={<CreateEvent />} />
          <Route path="/edit-event/:eventId" element={<CreateEvent />} />
          <Route path="/admin" element={<Admin />} />
        </Route>
      </Route>

    </Routes>
  )
}

export default App