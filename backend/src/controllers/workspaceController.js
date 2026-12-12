const mongoose = require('mongoose')
const Workspace = require('../models/Workspace')
const WorkspaceMember = require('../models/WorkspaceMember')
const User = require('../models/User')
const Event = require('../models/Event')
const Booking = require('../models/Booking')
const Notification = require('../models/Notification')

const rolesWithManagement = new Set(['owner', 'admin'])

async function getMembership(workspaceId, userId) {
  if (!mongoose.isValidObjectId(workspaceId)) return null
  return WorkspaceMember.findOne({ workspaceId, userId, status: 'active' })
}

async function createWorkspace(req, res, next) {
  try {
    const name = req.body.name?.trim()
    const description = req.body.description?.trim() || ''

    if (!name) return res.status(400).json({ message: 'Workspace name is required' })

    const workspace = await Workspace.create({
      name,
      description,
      ownerId: req.user.id
    })

    await WorkspaceMember.create({
      workspaceId: workspace._id,
      userId: req.user.id,
      role: 'owner',
      status: 'active'
    })

    res.status(201).json({ workspace })
  } catch (error) {
    next(error)
  }
}

async function getMyWorkspaces(req, res, next) {
  try {
    const memberships = await WorkspaceMember.find({ userId: req.user.id, status: 'active' })
      .populate('workspaceId')
      .sort({ updatedAt: -1 })

    res.json(memberships
      .filter(member => member.workspaceId)
      .map(member => ({
        _id: member.workspaceId._id,
        name: member.workspaceId.name,
        description: member.workspaceId.description,
        role: member.role,
        ownerId: member.workspaceId.ownerId
      })))
  } catch (error) {
    next(error)
  }
}

async function getWorkspaceDashboard(req, res, next) {
  try {
    const membership = await getMembership(req.params.id, req.user.id)
    if (!membership) return res.status(403).json({ message: 'Workspace access denied' })

    const workspace = await Workspace.findById(req.params.id)
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' })

    const members = await WorkspaceMember.find({ workspaceId: workspace._id, status: 'active' })
      .populate('userId', 'name email role')
      .sort({ role: 1, createdAt: 1 })

    const events = await Event.find({ workspaceId: workspace._id }).sort({ date: 1 })
    const eventIds = events.map(event => event._id)
    const [totalBookings, paidBookings, activity] = await Promise.all([
      Booking.countDocuments({ eventId: { $in: eventIds } }),
      Booking.countDocuments({ eventId: { $in: eventIds }, paymentStatus: 'paid' }),
      Notification.find({ workspaceId: workspace._id }).sort({ createdAt: -1 }).limit(20)
    ])

    res.json({
      workspace,
      membership: { role: membership.role },
      members,
      events,
      stats: {
        totalMembers: members.length,
        totalEvents: events.length,
        totalBookings,
        paidBookings
      },
      activity
    })
  } catch (error) {
    next(error)
  }
}

async function inviteMember(req, res, next) {
  try {
    const membership = await getMembership(req.params.id, req.user.id)
    if (!membership || !rolesWithManagement.has(membership.role)) {
      return res.status(403).json({ message: 'Only the owner or workspace admin can invite members' })
    }

    const email = req.body.email?.trim().toLowerCase()
    const role = req.body.role || 'event_manager'
    if (!email) return res.status(400).json({ message: 'Email is required' })
    if (!['admin', 'event_manager'].includes(role)) {
      return res.status(400).json({ message: 'Invalid workspace role' })
    }

    const user = await User.findOne({ email })
    if (!user) return res.status(404).json({ message: 'Registered user not found' })

    let member = await WorkspaceMember.findOne({ workspaceId: req.params.id, userId: user._id })
    if (member) {
      member.role = role
      member.status = 'active'
      await member.save()
    } else {
      member = await WorkspaceMember.create({
        workspaceId: req.params.id,
        userId: user._id,
        role,
        status: 'active'
      })
    }

    const notification = await Notification.create({
      userId: user._id,
      workspaceId: req.params.id,
      type: 'workspace_invite',
      title: 'Workspace access granted',
      message: `You have been added to a workspace as ${role.replace('_', ' ')}`
    })

    const io = req.app.get('io')
    io.to(`user:${user._id}`).emit('notification', notification)
    io.to(`workspace:${req.params.id}`).emit('workspace-member-updated', { memberId: member._id })

    res.status(201).json({ member: await member.populate('userId', 'name email role') })
  } catch (error) {
    next(error)
  }
}

async function removeMember(req, res, next) {
  try {
    const membership = await getMembership(req.params.id, req.user.id)
    if (!membership || membership.role !== 'owner') {
      return res.status(403).json({ message: 'Only the workspace owner can remove members' })
    }

    if (!mongoose.isValidObjectId(req.params.memberId)) {
      return res.status(400).json({ message: 'Invalid member ID' })
    }

    const member = await WorkspaceMember.findOne({ _id: req.params.memberId, workspaceId: req.params.id })
    if (!member) return res.status(404).json({ message: 'Workspace member not found' })
    if (member.role === 'owner') return res.status(400).json({ message: 'The workspace owner cannot be removed' })

    await member.deleteOne()

    const io = req.app.get('io')
    io.to(`workspace:${req.params.id}`).emit('workspace-member-updated', { removedMemberId: member._id })
    io.in(`user:${member.userId}`).socketsLeave(`workspace:${req.params.id}`)

    res.json({ message: 'Workspace member removed' })
  } catch (error) {
    next(error)
  }
}

async function getNotifications(req, res, next) {
  try {
    const memberships = await WorkspaceMember.find({ userId: req.user.id, status: 'active' }).select('workspaceId')
    const workspaceIds = memberships.map(member => member.workspaceId)
    const filter = {
      $or: [
        { userId: req.user.id },
        { userId: null },
        { workspaceId: { $in: workspaceIds } }
      ]
    }

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(30)

    res.json(notifications.map(notification => ({
      ...notification.toObject(),
      unread: !notification.readBy.some(userId => String(userId) === String(req.user.id))
    })))
  } catch (error) {
    next(error)
  }
}

async function markNotificationsRead(req, res, next) {
  try {
    const memberships = await WorkspaceMember.find({ userId: req.user.id, status: 'active' }).select('workspaceId')
    const workspaceIds = memberships.map(member => member.workspaceId)
    await Notification.updateMany({
      $or: [
        { userId: req.user.id },
        { userId: null },
        { workspaceId: { $in: workspaceIds } }
      ]
    }, { $addToSet: { readBy: req.user.id } })

    res.json({ message: 'Notifications marked as read' })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  createWorkspace,
  getMyWorkspaces,
  getWorkspaceDashboard,
  inviteMember,
  removeMember,
  getNotifications,
  markNotificationsRead
}
