const WorkspaceMember = require('../models/WorkspaceMember')

module.exports = (io, socket) => {
  socket.on('join:workspace', async (workspaceId, acknowledge = () => {}) => {
    if (!workspaceId) return acknowledge({ ok: false, message: 'A workspace ID is required' })

    try {
      const membership = await WorkspaceMember.findOne({
        workspaceId,
        userId: socket.user.id,
        status: 'active'
      })

      if (!membership) {
        return acknowledge({ ok: false, message: 'Workspace access denied' })
      }

      socket.join(`workspace:${workspaceId}`)
      acknowledge({ ok: true, role: membership.role })
    } catch (error) {
      acknowledge({ ok: false, message: 'Unable to join workspace' })
    }
  })

  socket.on('leave:workspace', (workspaceId) => {
    if (workspaceId) socket.leave(`workspace:${workspaceId}`)
  })
}
