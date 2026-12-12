
const express = require('express');
const router = express.Router();

const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');

const {
  requireAuth,
  requireAdmin
} = require('../middleware/authMiddleware');

// All admin routes require authentication and admin role
router.use(requireAuth, requireAdmin);

// GET ALL USERS
router.get('/users', (req, res) => {
  User.find()
    .select('-password')
    .sort({ createdAt: -1 })
    .then(users => {
      res.status(200).json(users);
    })
    .catch(error => {
      res.status(500).json({ message: error.message });
    });
});

// GET ALL BOOKINGS
router.get('/bookings', (req, res) => {
  Booking.find()
    .populate('userId', 'name email')
    .populate('eventId', 'title date location')
    .sort({ createdAt: -1 })
    .then(bookings => {
      res.status(200).json(bookings);
    })
    .catch(error => {
      res.status(500).json({ message: error.message });
    });
});

// Cancel a pending booking and return its tickets to inventory
router.delete('/bookings/:id', (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid booking ID' });
  }

  Booking.findOneAndUpdate(
    { _id: req.params.id, bookingStatus: 'pending' },
    { bookingStatus: 'cancelled' },
    { new: true }
  )
    .then(booking => {
      if (!booking) {
        return res.status(404).json({ message: 'Pending booking not found' });
      }

      return Event.findByIdAndUpdate(booking.eventId, {
        $inc: { availableTickets: booking.numberOfTickets }
      }).then(event => {
        if (!event) {
          return Booking.findByIdAndUpdate(booking._id, {
            bookingStatus: 'pending'
          }).then(() => {
            res.status(404).json({ message: 'Event not found; booking was not cancelled' });
          });
        }

        const io = req.app.get('io')
        io.to(`event:${booking.eventId}`).emit('ticket-availability-updated', {
          eventId: String(booking.eventId),
          availableTickets: event.availableTickets
        })
        io.to(`user:${booking.userId}`).emit('booking-status-updated', {
          bookingId: String(booking._id),
          bookingStatus: 'cancelled'
        })
        io.to('admin').emit('admin-booking-status-updated', {
          bookingId: String(booking._id),
          bookingStatus: 'cancelled'
        })

        Notification.create({
          userId: booking.userId,
          eventId: booking.eventId,
          type: 'booking_cancelled',
          title: 'Booking cancelled',
          message: 'An administrator cancelled your pending booking',
          data: { bookingId: booking._id }
        }).catch(error => console.error('Failed to persist cancellation notification:', error))

        res.status(200).json({ message: 'Booking cancelled successfully' });
      });
    })
    .catch(error => {
      res.status(500).json({ message: error.message });
    });
});

// DASHBOARD STATISTICS
router.get('/dashboard', (req, res) => {
  Promise.all([
    User.countDocuments(),
    Event.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ paymentStatus: 'paid' })
  ])
    .then(([users, events, bookings, paidBookings]) => {
      res.status(200).json({
        totalUsers: users,
        totalEvents: events,
        totalBookings: bookings,
        paidBookings
      });
    })
    .catch(error => {
      res.status(500).json({ message: error.message });
    });
});

module.exports = router;
