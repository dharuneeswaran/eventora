const Event = require('../models/Event')

const getEvents = (req, res, next) => {
    Event.find()
        .sort({ date: 1 })
        .then((events) => {
            res.json(events)
        })
        .catch(next)
}

const getEventById = (req, res, next) => {
    Event.findById(req.params.id)
        .then((event) => {
            if (!event) {
                return res.status(404).json({
                    message: 'Event not found'
                })
            }

            res.json(event)
        })
        .catch(next)
}

const createEvent = (req, res, next) => {
    Event.create(req.body)
        .then((event) => {
            res.status(201).json({
                message: 'Event created successfully',
                event
            })
        })
        .catch(next)
}

const updateEvent = (req, res, next) => {
    Event.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
            new: true,
            runValidators: true
        }
    )
        .then((event) => {
            if (!event) {
                return res.status(404).json({
                    message: 'Event not found'
                })
            }

            res.json({
                message: 'Event updated successfully',
                event
            })
        })
        .catch(next)
}

const deleteEvent = (req, res, next) => {
    Event.findByIdAndDelete(req.params.id)
        .then((event) => {
            if (!event) {
                return res.status(404).json({
                    message: 'Event not found'
                })
            }

            res.json({
                message: 'Event deleted successfully'
            })
        })
        .catch(next)
}

module.exports = {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent
}