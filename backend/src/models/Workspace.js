const mongoose = require('mongoose')

const workspaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
)

workspaceSchema.index({ ownerId: 1, name: 1 })

module.exports = mongoose.model('Workspace', workspaceSchema)
