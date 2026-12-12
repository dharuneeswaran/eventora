const User = require('../models/User')
const Event = require('../models/Event')
const Booking = require('../models/Booking')

const getDashboard = (req, res, next) => {
    Promise.all([
        User.countDocuments(),
        Event.countDocuments(),
        Booking.countDocuments(),
        Booking.countDocuments({ paymentStatus: 'paid' })
    ])
        .then(([users, events, bookings, paidBookings]) => {
            res.json({
                totalUsers: users,
                totalEvents: events,
                totalBookings: bookings,
                paidBookings
            })
        })
        .catch(next)
}

const getAllUsers = (req, res, next) => {
    User.find()
        .select('-password')
        .sort({ createdAt: -1 })
        .then((users) => {
            res.json(users)
        })
        .catch(next)
}

const getAllBookings = (req, res, next) => {
    Booking.find()
        .populate('userId', 'name email')
        .populate('eventId', 'title date location')
        .sort({ createdAt: -1 })
        .then((bookings) => {
            res.json(bookings)
        })
        .catch(next)
}

module.exports = {
    getDashboard,
    getAllUsers,
    getAllBookings
}