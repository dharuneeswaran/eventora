
const express = require('express');
const router = express.Router();

const { requireAuth } = require('../middleware/authMiddleware');
const {
  createBooking,
  getMyBookings,
  cancelBooking
} = require('../controllers/bookingController');

// CREATE BOOKING
router.post('/', requireAuth, createBooking);

// GET MY BOOKINGS
router.get('/', requireAuth, getMyBookings);

// CANCEL MY PENDING BOOKING
router.delete('/:id', requireAuth, cancelBooking);

module.exports = router;
