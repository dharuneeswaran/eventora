const cloudinary = require('cloudinary').v2

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

const ensureConfigured = () => {
  const { cloud_name, api_key, api_secret } = cloudinary.config()

  if (!cloud_name || !api_key || !api_secret) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.')
  }
}

const uploadImage = (buffer) => new Promise((resolve, reject) => {
  try {
    ensureConfigured()
  } catch (error) {
    reject(error)
    return
  }

  const stream = cloudinary.uploader.upload_stream(
    {
      folder: 'eventora/events',
      resource_type: 'image'
    },
    (error, result) => {
      if (error) {
        reject(error)
        return
      }

      if (!result?.secure_url || !result.public_id) {
        reject(new Error('Cloudinary did not return an image URL.'))
        return
      }

      resolve(result)
    }
  )

  stream.end(buffer)
})

const deleteImage = async (publicId) => {
  ensureConfigured()
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error(`Cloudinary could not remove image ${publicId}.`)
  }
}

module.exports = { uploadImage, deleteImage }
