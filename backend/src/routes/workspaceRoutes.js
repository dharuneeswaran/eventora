const express = require('express')
const router = express.Router()
const { requireAuth } = require('../middleware/authMiddleware')
const {
  createWorkspace,
  getMyWorkspaces,
  getWorkspaceDashboard,
  inviteMember,
  removeMember,
  getNotifications,
  markNotificationsRead
} = require('../controllers/workspaceController')

router.use(requireAuth)

router.get('/notifications', getNotifications)
router.put('/notifications/read', markNotificationsRead)
router.get('/', getMyWorkspaces)
router.post('/', createWorkspace)
router.get('/:id/dashboard', getWorkspaceDashboard)
router.post('/:id/members', inviteMember)
router.delete('/:id/members/:memberId', removeMember)

module.exports = router
