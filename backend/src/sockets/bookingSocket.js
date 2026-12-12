module.exports = (io, socket) => {
  socket.on('join:event', (eventId, acknowledge = () => {}) => {
    if (!eventId || typeof eventId !== 'string') {
      return acknowledge({ ok: false, message: 'A valid event ID is required' })
    }

    socket.join(`event:${eventId}`)
    acknowledge({ ok: true, room: `event:${eventId}` })
  })

  socket.on('leave:event', (eventId) => {
    if (eventId) socket.leave(`event:${eventId}`)
  })

  socket.on('booking-status-change', (payload, acknowledge = () => {}) => {
    if (socket.user.role !== 'admin') {
      return acknowledge({ ok: false, message: 'Admin permission required' })
    }

    if (!payload?.bookingId || !payload?.userId) {
      return acknowledge({ ok: false, message: 'Booking and user IDs are required' })
    }

    io.to(`user:${payload.userId}`).emit('booking-status-updated', payload)
    io.to('admin').emit('admin-booking-status-updated', payload)
    acknowledge({ ok: true })
  })
}
