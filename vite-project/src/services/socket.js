import { io } from 'socket.io-client'

export function createSocket(token) {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
  const socketUrl = import.meta.env.VITE_SOCKET_URL || apiUrl.replace(/\/api\/?$/, '')

  return io(socketUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 500
  })
}
