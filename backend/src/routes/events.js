
const express = require('express');
const router = express.Router();

const Event = require('../models/Event');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const uploadEventImage = require('../middleware/eventImageUpload');
const { uploadImage, deleteImage } = require('../config/cloudinary');
const mongoose = require('mongoose');
const WorkspaceMember = require('../models/WorkspaceMember');
const Notification = require('../models/Notification');

const cleanupUploadedImage = async (image) => {
  if (!image?.public_id) return

  try {
    await deleteImage(image.public_id)
  } catch (error) {
    console.error('Failed to clean up an unused Cloudinary image:', error)
  }
}

// GET - Get all events
router.get('/', (req, res) => {
  Event.find()
    .then(events => {
      res.status(200).json(events);
    })
    .catch(error => {
      res.status(500).json({ message: error.message });
    });
});

// GET - Get one event
router.get('/:id', (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid event ID' });
  }

  Event.findById(req.params.id)
    .then(event => {
      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }
      res.status(200).json(event);
    })
    .catch(error => {
      res.status(400).json({ message: 'Invalid event ID' });
    });
});

// POST - Create event
router.post('/', requireAuth, requireAdmin, uploadEventImage, async (req, res, next) => {
  let uploadedImage
  try {
    uploadedImage = req.file ? await uploadImage(req.file.buffer) : null;
    let workspaceId = req.body.workspaceId || null
    if (workspaceId) {
      const membership = await WorkspaceMember.findOne({
        workspaceId,
        userId: req.user.id,
        status: 'active',
        role: { $in: ['owner', 'admin', 'event_manager'] }
      })
      if (!membership) return res.status(403).json({ message: 'Workspace access denied' })
    }

    const event = await Event.create({
      workspaceId,
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      date: req.body.date,
      time: req.body.time,
      location: req.body.location,
      ticketPrice: req.body.ticketPrice,
      availableTickets: req.body.availableTickets,
      image: uploadedImage?.secure_url || req.body.image || '',
      imagePublicId: uploadedImage?.public_id || ''
    });

    if (workspaceId) {
      const io = req.app.get('io')
      io.to(`workspace:${workspaceId}`).emit('workspace-event-created', event)
      await Notification.create({
        workspaceId,
        eventId: event._id,
        type: 'workspace_event_created',
        title: 'New event created',
        message: `${event.title} was created in the workspace`,
        data: { eventId: event._id }
      })
    }

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    await cleanupUploadedImage(uploadedImage)
    next(error);
  }
});

// PUT - Update event
router.put('/:id', requireAuth, requireAdmin, uploadEventImage, async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid event ID' });
  }

  let uploadedImage
  try {
    const existingEvent = await Event.findById(req.params.id)
    if (!existingEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const updates = {};
    if (Object.hasOwn(req.body, 'workspaceId') && req.body.workspaceId) {
      const membership = await WorkspaceMember.findOne({
        workspaceId: req.body.workspaceId,
        userId: req.user.id,
        status: 'active',
        role: { $in: ['owner', 'admin', 'event_manager'] }
      })
      if (!membership) return res.status(403).json({ message: 'Workspace access denied' })
      updates.workspaceId = req.body.workspaceId
    }
    for (const field of ['title', 'description', 'category', 'date', 'time', 'location', 'ticketPrice', 'availableTickets', 'status']) {
      if (Object.hasOwn(req.body, field)) updates[field] = req.body[field];
    }

    if (req.file) {
      uploadedImage = await uploadImage(req.file.buffer);
      updates.image = uploadedImage.secure_url;
      updates.imagePublicId = uploadedImage.public_id;
    } else if (typeof req.body.image === 'string') {
      updates.image = req.body.image;
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!event) {
      await cleanupUploadedImage(uploadedImage)
      return res.status(404).json({ message: 'Event not found' });
    }

    let message = 'Event updated successfully';
    if (uploadedImage && existingEvent.imagePublicId) {
      try {
        await deleteImage(existingEvent.imagePublicId)
      } catch (error) {
        console.error('Event image was updated but the previous Cloudinary image could not be removed:', error)
        message = 'Event updated successfully, but the previous image could not be removed from Cloudinary.';
      }
    }

    const io = req.app.get('io')
    io.to(`event:${event._id}`).emit('event-updated', event)
    if (event.workspaceId) {
      io.to(`workspace:${event.workspaceId}`).emit('workspace-event-updated', event)
      await Notification.create({
        workspaceId: event.workspaceId,
        eventId: event._id,
        type: 'workspace_event_updated',
        title: 'Event updated',
        message: `${event.title} was updated`,
        data: { eventId: event._id }
      })
    }

    res.status(200).json({
      message,
      event
    });
  } catch (error) {
    await cleanupUploadedImage(uploadedImage)
    next(error);
  }
});

// DELETE - Delete event
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid event ID' });
  }

  Event.findByIdAndDelete(req.params.id)
    .then(async event => {
      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }

      let message = 'Event deleted successfully';
      if (event.imagePublicId) {
        try {
          await deleteImage(event.imagePublicId)
        } catch (error) {
          console.error('Event was deleted but its Cloudinary image could not be removed:', error)
          message = 'Event deleted successfully, but its image could not be removed from Cloudinary.';
        }
      }

      const io = req.app.get('io')
      io.to(`event:${event._id}`).emit('event-cancelled', {
        eventId: String(event._id),
        title: event.title
      })
      if (event.workspaceId) {
        io.to(`workspace:${event.workspaceId}`).emit('workspace-event-updated', {
          eventId: String(event._id),
          status: 'cancelled'
        })
      }

      res.status(200).json({ message });
    })
    .catch(error => {
      res.status(400).json({ message: 'Invalid event ID' });
    });
});

module.exports = router;
