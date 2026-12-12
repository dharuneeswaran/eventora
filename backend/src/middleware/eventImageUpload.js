const multer = require('multer')

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter: (req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Choose a JPEG, PNG, or WebP image.')
      error.status = 400
      callback(error)
      return
    }

    callback(null, true)
  }
})

const uploadEventImage = (req, res, next) => {
  imageUpload.single('image')(req, res, (error) => {
    if (!error) {
      next()
      return
    }

    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : error.status || 400
    res.status(status).json({
      message: error.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be 5 MB or smaller.'
        : error.message
    })
  })
}

module.exports = uploadEventImage
