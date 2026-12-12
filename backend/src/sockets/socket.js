const { Server } = require('socket.io')
const socketAuth = require('./socketAuth')
const bookingSocket = require('./bookingSocket')
const workspaceSocket = require('./workspaceSocket')

function initializeSockets(httpServer) {
  const configuredOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map(origin => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)

  const io = new Server(httpServer, {
    cors: {
      origin: configuredOrigins,
      credentials: true
    }
  })

  io.use(socketAuth)

  io.on('connection', (socket) => {
    bookingSocket(io, socket)
    workspaceSocket(io, socket)

    socket.on('disconnect', (reason) => {
      console.log(`Socket disconnected (${socket.user.id}): ${reason}`)
    })
  })

  return io
}

module.exports = initializeSockets
