import { useEffect, useState } from 'react'
import api from '../api'
import { useWorkspace } from '../context/WorkspaceContext'

function Workspace() {
  const { activeWorkspace, workspaces, createWorkspace, loading: workspacesLoading, error: workspaceError } = useWorkspace()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('event_manager')

  useEffect(() => {
    if (!activeWorkspace?._id) {
      setDashboard(null)
      return
    }

    setLoading(true)
    setError('')
    api.get(`/workspaces/${activeWorkspace._id}/dashboard`)
      .then(response => setDashboard(response.data))
      .catch(requestError => setError(requestError.response?.data?.message || 'Unable to load workspace dashboard.'))
      .finally(() => setLoading(false))
  }, [activeWorkspace])

  const create = async event => {
    event.preventDefault()
    setError('')
    try {
      await createWorkspace({ name, description })
      setName('')
      setDescription('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Workspace creation failed.')
    }
  }

  const invite = async event => {
    event.preventDefault()
    if (!activeWorkspace?._id) return
    setError('')
    try {
      await api.post(`/workspaces/${activeWorkspace._id}/members`, {
        email: inviteEmail,
        role: inviteRole
      })
      setInviteEmail('')
      const response = await api.get(`/workspaces/${activeWorkspace._id}/dashboard`)
      setDashboard(response.data)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to invite workspace member.')
    }
  }

  const removeMember = async memberId => {
    if (!window.confirm('Remove this workspace member?')) return
    try {
      await api.delete(`/workspaces/${activeWorkspace._id}/members/${memberId}`)
      const response = await api.get(`/workspaces/${activeWorkspace._id}/dashboard`)
      setDashboard(response.data)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to remove workspace member.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-purple-700">Workspace</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">{activeWorkspace?.name || 'Create a workspace'}</h1>
          <p className="mt-2 text-slate-600">Manage events, members and activity in one place.</p>
        </div>
      </div>

      {(error || workspaceError) && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error || workspaceError}</p>}
      {(loading || workspacesLoading) && <p className="py-8 text-slate-500">Loading workspace...</p>}

      {workspaces.length === 0 && (
        <form onSubmit={create} className="mt-7 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Create workspace</h2>
          <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="workspace-name">Name</label>
          <input id="workspace-name" value={name} onChange={event => setName(event.target.value)} required className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3" />
          <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="workspace-description">Description</label>
          <textarea id="workspace-description" value={description} onChange={event => setDescription(event.target.value)} rows="3" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3" />
          <button type="submit" className="mt-5 rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white">Create workspace</button>
        </form>
      )}

      {dashboard && (
        <>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Members', dashboard.stats.totalMembers],
              ['Events', dashboard.stats.totalEvents],
              ['Bookings', dashboard.stats.totalBookings],
              ['Paid bookings', dashboard.stats.paidBookings]
            ].map(([title, value]) => (
              <article key={title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">{title}</p>
                <p className="mt-2 text-3xl font-bold text-purple-800">{value}</p>
              </article>
            ))}
          </div>

          {['owner', 'admin'].includes(dashboard.membership.role) && (
            <form onSubmit={invite} className="mt-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Invite member</h2>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input type="email" required value={inviteEmail} onChange={event => setInviteEmail(event.target.value)} placeholder="Registered user email" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5" />
                <select value={inviteRole} onChange={event => setInviteRole(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2.5">
                  <option value="event_manager">Event Manager</option>
                  <option value="admin">Admin</option>
                </select>
                <button type="submit" className="rounded-lg bg-purple-700 px-4 py-2.5 font-semibold text-white">Invite</button>
              </div>
            </form>
          )}

          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Members</h2>
              <div className="mt-4 divide-y divide-slate-100">
                {dashboard.members.map(member => (
                  <div key={member._id} className="flex items-center justify-between gap-3 py-3">
                    <div><p className="font-semibold text-slate-900">{member.userId?.name}</p><p className="text-xs text-slate-500">{member.role.replace('_', ' ')}</p></div>
                    {dashboard.membership.role === 'owner' && member.role !== 'owner' && (
                      <button type="button" onClick={() => removeMember(member._id)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700">Remove</button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Workspace events</h2>
              {dashboard.events.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No events in this workspace yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {dashboard.events.map(event => (
                    <div key={event._id} className="py-3"><p className="font-semibold text-slate-900">{event.title}</p><p className="mt-1 text-sm text-slate-500">{event.availableTickets} tickets available</p></div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="mt-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Recent activity</h2>
            {dashboard.activity.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No recent activity.</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {dashboard.activity.map(item => (
                  <div key={item._id} className="py-3"><p className="text-sm font-semibold text-slate-900">{item.title}</p><p className="mt-1 text-sm text-slate-500">{item.message}</p></div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default Workspace
