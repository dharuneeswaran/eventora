import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'
import { useSocket } from './SocketContext'

const WorkspaceContext = createContext(null)

export function WorkspaceProvider({ children }) {
  const { token } = useAuth()
  const { socket } = useSocket()
  const [workspaces, setWorkspaces] = useState([])
  const [activeWorkspace, setActiveWorkspace] = useState(() => {
    const stored = localStorage.getItem('eventora-active-workspace')
    if (!stored) return null

    try {
      return JSON.parse(stored)
    } catch {
      localStorage.removeItem('eventora-active-workspace')
      return null
    }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadWorkspaces = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/workspaces')
      setWorkspaces(response.data)

      const storedId = localStorage.getItem('eventora-active-workspace-id')
      const nextActive = response.data.find(workspace => workspace._id === storedId) || response.data[0] || null
      if (nextActive) {
        localStorage.setItem('eventora-active-workspace-id', nextActive._id)
      } else {
        localStorage.removeItem('eventora-active-workspace-id')
      }
      setActiveWorkspace(nextActive)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load workspaces.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadWorkspaces()
  }, [loadWorkspaces])

  useEffect(() => {
    if (!socket || !activeWorkspace) return undefined

    socket.emit('join:workspace', activeWorkspace._id, () => {})
    return () => socket.emit('leave:workspace', activeWorkspace._id)
  }, [socket, activeWorkspace])

  const switchWorkspace = workspace => {
    setActiveWorkspace(workspace)
    localStorage.setItem('eventora-active-workspace-id', workspace._id)
    localStorage.setItem('eventora-active-workspace', JSON.stringify(workspace))
  }

  const createWorkspace = async data => {
    const response = await api.post('/workspaces', data)
    await loadWorkspaces()
    switchWorkspace(response.data.workspace)
    return response.data.workspace
  }

  return (
    <WorkspaceContext.Provider value={{
      workspaces,
      activeWorkspace,
      loading,
      error,
      switchWorkspace,
      createWorkspace,
      reloadWorkspaces: loadWorkspaces
    }}>
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  return useContext(WorkspaceContext)
}
