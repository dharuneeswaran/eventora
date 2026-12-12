import { useWorkspace } from '../context/WorkspaceContext'

function WorkspaceSwitcher() {
  const { workspaces, activeWorkspace, switchWorkspace, loading } = useWorkspace()

  if (loading) return <span className="text-xs text-slate-500">Loading workspaces...</span>
  if (workspaces.length === 0) return null

  return (
    <label className="flex items-center gap-2 text-sm text-slate-400">
      <span className="hidden lg:inline font-semibold">Workspace</span>
      <select
        value={activeWorkspace?._id || ''}
        onChange={event => {
          const workspace = workspaces.find(item => item._id === event.target.value)
          if (workspace) switchWorkspace(workspace)
        }}
        className="max-w-36 rounded-lg border border-[#374151] bg-[#1F2937] px-2 py-2 text-sm font-semibold text-slate-200 outline-none focus:border-violet-500"
        aria-label="Switch workspace"
      >
        {workspaces.map(workspace => (
          <option key={workspace._id} value={workspace._id}>{workspace.name}</option>
        ))}
      </select>
    </label>
  )
}

export default WorkspaceSwitcher
