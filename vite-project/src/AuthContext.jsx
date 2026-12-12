import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

function readSession() {
  const token = localStorage.getItem('token')
  let user = null

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    localStorage.removeItem('user')
  }

  return { token, user }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  useEffect(() => {
    const syncSession = () => setSession(readSession())

    window.addEventListener('storage', syncSession)
    window.addEventListener('eventora-session-change', syncSession)

    const interval = window.setInterval(syncSession, 500)

    return () => {
      window.removeEventListener('storage', syncSession)
      window.removeEventListener('eventora-session-change', syncSession)
      window.clearInterval(interval)
    }
  }, [])

  const login = (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setSession({ token, user })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setSession({ token: null, user: null })
  }

  return (
    <AuthContext.Provider value={{ ...session, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
