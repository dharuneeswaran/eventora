const jwt = require('jsonwebtoken')

module.exports = (socket, next) => {
  const token = socket.handshake.auth?.token

  if (!token) return next(new Error('Authentication required'))

  jwt.verify(token, process.env.JWT_SECRET, (error, decoded) => {
    if (error) return next(new Error('Invalid or expired token'))

    socket.user = decoded
    socket.join(`user:${decoded.id}`)

    if (decoded.role === 'admin') socket.join('admin')

    next()
  })
}
