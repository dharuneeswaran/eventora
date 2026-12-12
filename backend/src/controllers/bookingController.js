const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Event = require('../models/Event')
const Notification = require('../models/Notification')

const createBooking = async (req, res, next) => {
    const { eventId, numberOfTickets } = req.body

    if (!mongoose.isValidObjectId(eventId)) {
        return res.status(400).json({
            message: 'Invalid event ID'
        })
    }

    if (!Number.isSafeInteger(numberOfTickets) || numberOfTickets < 1) {
        return res.status(400).json({
            message: 'Enter a valid ticket quantity'
        })
    }

    try {
        const event = await Event.findOneAndUpdate(
            {
                _id: eventId,
                availableTickets: { $gte: numberOfTickets }
            },
            {
                $inc: { availableTickets: -numberOfTickets }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        )

        if (!event) {
            const eventExists = await Event.exists({ _id: eventId })
            return res.status(eventExists ? 409 : 404).json({
                message: eventExists ? 'Not enough tickets available' : 'Event not found'
            })
        }

        let booking
        try {
            booking = await Booking.create({
                userId: req.user.id,
                eventId: event._id,
                numberOfTickets,
                totalAmount: event.ticketPrice * numberOfTickets,
                bookingStatus: 'pending',
                paymentStatus: 'pending'
            })
        } catch (error) {
            const rollback = await Event.updateOne(
                { _id: event._id },
                { $inc: { availableTickets: numberOfTickets } }
            )

            if (rollback.matchedCount !== 1) {
                return next(new Error('Booking could not be saved and ticket availability could not be restored.'))
            }

            return next(error)
        }

        const io = req.app.get('io')
        io.to(`event:${event._id}`).emit('ticket-availability-updated', {
            eventId: String(event._id),
            availableTickets: event.availableTickets
        })
        io.to('admin').emit('booking-created', {
            bookingId: String(booking._id),
            eventId: String(event._id),
            eventTitle: event.title,
            numberOfTickets,
            availableTickets: event.availableTickets
        })

        await Notification.create({
            userId: req.user.id,
            eventId: event._id,
            type: 'booking_created',
            title: 'Booking confirmed',
            message: `${numberOfTickets} ticket${numberOfTickets === 1 ? '' : 's'} booked for ${event.title}`,
            data: { bookingId: booking._id, availableTickets: event.availableTickets }
        })

        io.to(`user:${req.user.id}`).emit('notification', {
            type: 'booking_created',
            title: 'Booking created',
            message: `${numberOfTickets} ticket${numberOfTickets === 1 ? '' : 's'} reserved for ${event.title}`,
            eventId: String(event._id)
        })

        if (event.workspaceId) {
            io.to(`workspace:${event.workspaceId}`).emit('workspace-booking-created', {
                bookingId: String(booking._id),
                eventId: String(event._id),
                eventTitle: event.title,
                numberOfTickets,
                availableTickets: event.availableTickets
            })
            await Notification.create({
                workspaceId: event.workspaceId,
                eventId: event._id,
                type: 'workspace_booking',
                title: 'New workspace booking',
                message: `${numberOfTickets} ticket${numberOfTickets === 1 ? '' : 's'} booked for ${event.title}`,
                data: { bookingId: booking._id }
            })
        }

        return res.status(201).json({
            message: 'Booking created successfully',
            booking
        })
    } catch (error) {
        return next(error)
    }
}

const getMyBookings = (req, res, next) => {
    Booking.find({ userId: req.user.id })
        .populate('eventId')
        .sort({ createdAt: -1 })
        .then((bookings) => {
            res.status(200).json(bookings)
        })
        .catch(next)
}

const cancelBooking = (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            message: 'Invalid booking ID'
        })
    }

    Booking.findOneAndUpdate(
        {
            _id: req.params.id,
            userId: req.user.id,
            bookingStatus: 'pending'
        },
        {
            bookingStatus: 'cancelled'
        },
        { returnDocument: 'after' }
    )
        .then((booking) => {
            if (!booking) {
                return res.status(404).json({
                    message: 'Pending booking not found'
                })
            }

            return Event.findByIdAndUpdate(booking.eventId, {
                $inc: { availableTickets: booking.numberOfTickets }
            }, { new: true }).then(async (event) => {
                const io = req.app.get('io')
                io.to(`event:${booking.eventId}`).emit('ticket-availability-updated', {
                    eventId: String(booking.eventId),
                    availableTickets: event?.availableTickets
                })

                await Notification.create({
                    userId: req.user.id,
                    eventId: booking.eventId,
                    type: 'booking_cancelled',
                    title: 'Booking cancelled',
                    message: `Your booking for ${event?.title || 'the event'} was cancelled`,
                    data: { bookingId: booking._id }
                })

                io.to(`user:${req.user.id}`).emit('booking-status-updated', {
                    bookingId: String(booking._id),
                    bookingStatus: 'cancelled'
                })

                res.status(200).json({
                    message: 'Booking cancelled successfully',
                    booking
                })
            })
        })
        .catch(next)
}

module.exports = {
    createBooking,
    getMyBookings,
    cancelBooking
}