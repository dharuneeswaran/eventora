import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from '../AuthContext'
import { createSocket } from '../services/socket'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { token } = useAuth()
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!token) {
      setSocket(currentSocket => {
        currentSocket?.disconnect()
        return null
      })
      setConnected(false)
      return undefined
    }

    const nextSocket = createSocket(token)
    nextSocket.on('connect', () => setConnected(true))
    nextSocket.on('disconnect', () => setConnected(false))
    nextSocket.on('connect_error', () => setConnected(false))
    setSocket(nextSocket)

    return () => {
      nextSocket.off('connect')
      nextSocket.off('disconnect')
      nextSocket.off('connect_error')
      nextSocket.disconnect()
    }
  }, [token])

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  return useContext(SocketContext)
}
