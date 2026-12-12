import { io } from 'socket.io-client'
import api from '../api'

export function createSocket(token) {
  const socketUrl = import.meta.env.VITE_SOCKET_URL || api.defaults.baseURL.replace(/\/api\/?$/i, '')

  return io(socketUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 500
  })
}
