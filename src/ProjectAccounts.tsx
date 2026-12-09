import { useEffect, useRef, useState, type FormEvent } from 'react'
import { apiRequest } from './auth'
import './ProjectAccounts.css'

type Person = { id: string; name: string; email: string; contact: string; designation: string | null; is_active: boolean }
type Account = { id: string; name: string; email: string | null; mobile: string; role: string; active: boolean; linkedConnectId?: string | null }
type Project = { id?: string; projectId?: string; name: string; modules?: string[]; packages?: { id: string; sequenceNo: number }[] }
type Candidate = { id: string; username: string }
type Metadata = {
  account: Account | null; candidates: Account[]; roles: { value: string; label: string; code?: string }[]
  projects: Project[]; roleField: string; nameField: string; mobileField: string; multipleProjects?: boolean; memberships?: boolean
  reporting?: { reportingManagers: Candidate[]; engineers: Candidate[] }
}
type Status = Partial<Metadata> & { projectKey: string; accessGranted: boolean; unavailable?: boolean; message?: string }
const names: Record<string, string> = { irritrack: 'IrriTrack', railgrid: 'RailGrid', 'v-drive': 'Drive', powertrack: 'PowerTrack', 'solar-energy': 'Solar Energy', 'cetp-pali': 'CETP Pali' }
const message = (error: unknown) => error instanceof Error ? error.message : 'The request failed. Refresh account status before retrying.'

export function ProjectAccounts({ people, onChanged }: { people: Person[]; onChanged: () => Promise<void> }) {
  const [userId, setUserId] = useState('')
  const [statuses, setStatuses] = useState<Status[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editor, setEditor] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let cancelled = false
    if (!userId) return
    const load = async () => {
      setLoading(true); setError('')
      try {
        const result = await apiRequest<{ accounts: Status[] }>(`/admin/project-accounts?${new URLSearchParams({ userId })}`, undefined, 60000)
        if (!cancelled) setStatuses(result.accounts)
      } catch (cause) { if (!cancelled) setError(message(cause)) }
      finally { if (!cancelled) setLoading(false) }
    }
    void load()
    return () => { cancelled = true }
  }, [userId, version])
  const person = people.find(p => p.id === userId)
  return <section className="project-accounts">
    <div className="pa-heading"><div><h2>Project accounts</h2><p>Link one Connect identity to existing application accounts, or create accounts with their own roles and project access.</p></div></div>
    <label className="pa-field">Connect user<select value={userId} disabled={!!editor} onChange={e => { setUserId(e.target.value); setStatuses([]); setNotice(''); setError('') }}><option value="">Select a user</option>{people.map(p => <option key={p.id} value={p.id}>{p.name} — {p.email}{!p.is_active ? ' (inactive)' : ''}</option>)}</select></label>
    {person && <p className="pa-identity">{person.email} · {person.contact}<br /><small>Connect ID: {person.id}</small></p>}
    {error && <p role="alert" className="pa-error">{error}</p>}{notice && <p role="status" className="pa-notice">{notice}</p>}
    {loading ? <p role="status">Loading project accounts…</p> : person && <div className="pa-grid">{statuses.map(s => <article className="pa-card" key={s.projectKey}>
      <h3>{names[s.projectKey]}</h3>
      <span className="pa-status">{s.unavailable ? 'Unavailable' : !s.account ? s.accessGranted ? 'Pending linking' : 'Not assigned' : !s.account.active ? 'Local account inactive' : s.accessGranted ? 'Linked · Access assigned' : 'Linked · Access not assigned'}</span>
      {s.message && <p>{s.message}</p>}
      {s.account && <div className="pa-account"><strong>{s.account.name}</strong><span>{s.account.email || s.account.mobile}</span><span>Role: {s.account.role}</span><small>Local ID: {s.account.id}</small></div>}
      {!s.unavailable && !s.account && <button type="button" disabled={!person.is_active || !!editor} onClick={() => { setNotice(''); setEditor(s.projectKey) }}>Manage account</button>}
      {s.account && <p className="pa-help">Use Access to manage the Connect grant. Local permissions remain managed by {names[s.projectKey]}.</p>}
    </article>)}</div>}
    {userId && !editor && <button type="button" disabled={loading} onClick={() => setVersion(v => v + 1)}>Refresh account status</button>}
    {editor && person && <AccountEditor key={`${userId}:${editor}`} person={person} projectKey={editor} onClose={() => setEditor(null)} onSaved={async () => {
      setEditor(null); setNotice('Project account linked. Connect access was updated as selected.'); setVersion(v => v + 1); await onChanged()
    }} />}
  </section>
}

function AccountEditor({ person, projectKey, onClose, onSaved }: { person: Person; projectKey: string; onClose: () => void; onSaved: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState<'link' | 'create'>('link')
  const [metadata, setMetadata] = useState<Metadata | null>(null)
  const [query, setQuery] = useState(person.email)
  const [results, setResults] = useState<Account[]>([])
  const [searched, setSearched] = useState(false)
  const [selected, setSelected] = useState<Account | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [grantAccess, setGrantAccess] = useState(true)
  const [name, setName] = useState(person.name)
  const [email, setEmail] = useState(person.email)
  const [mobile, setMobile] = useState(person.contact.replace(/^\+91(?=\d{10}$)/, ''))
  const [designation, setDesignation] = useState(person.designation || '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('')
  const [projectIds, setProjectIds] = useState<string[]>([])
  const [modules, setModules] = useState<Record<string, string[]>>({})
  const [managers, setManagers] = useState<Record<string, string>>({})
  const [engineers, setEngineers] = useState<Record<string, string>>({})
  const request = (action: string, body: object = {}) => apiRequest<Metadata>(`/admin/project-accounts/${action}`, { userId: person.id, projectKey, ...body }, 60000)
  useEffect(() => {
    dialog.current?.showModal()
    let cancelled = false
    apiRequest<Metadata>('/admin/project-accounts/query', { userId: person.id, projectKey }, 60000).then(data => {
      if (!cancelled) setMetadata(data)
    }).catch(cause => { if (!cancelled) setError(message(cause)) })
    return () => { cancelled = true }
  }, [person.id, projectKey])
  async function search(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setSelected(null); setResults([]); setSearched(false)
    try { setResults((await request('query', { query })).candidates); setSearched(true) } catch (cause) { setError(message(cause)) }
    finally { setBusy(false) }
  }
  async function save(event: FormEvent) {
    event.preventDefault()
    if (!metadata || (mode === 'link' && !selected)) return
    setBusy(true); setError('')
    try {
      const account: Record<string, unknown> = {
        [metadata.nameField]: name, [metadata.mobileField]: mobile,
        [metadata.roleField]: metadata.roleField === 'roleId' ? Number(role) : role,
        email, password, ...(designation ? { designation } : {}),
      }
      if (metadata.memberships) {
        account.memberships = projectIds.map(projectId => ({ projectId, modules: modules[projectId] || [] }))
        account.reportingLines = projectIds.filter(id => managers[id]).map(projectId => ({ projectId, managerUserId: managers[projectId], ...(engineers[projectId] ? { engineerUserId: engineers[projectId] } : {}) }))
      } else if (metadata.multipleProjects) account.projectIds = projectIds
      else if (metadata.projects.length) account.projectId = projectIds[0] || null
      await request(mode, mode === 'link' ? { localUserId: selected!.id, grantAccess } : { account, grantAccess })
      setPassword(''); await onSaved()
    } catch (cause) { setError(message(cause)) }
    finally { setBusy(false) }
  }
  return <dialog ref={dialog} className="pa-dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose() }}>
    <div className="pa-dialog-head"><div><h2>{names[projectKey]} account</h2><p>{person.name} · {person.email}</p></div><button type="button" disabled={busy} onClick={onClose} aria-label="Close account manager">×</button></div>
    <div className="pa-tabs"><button type="button" aria-pressed={mode === 'link'} disabled={busy} onClick={() => { setMode('link'); setError('') }}>Link existing account</button><button type="button" aria-pressed={mode === 'create'} disabled={busy} onClick={() => { setMode('create'); setError('') }}>Create new account</button></div>
    {error && <p role="alert" className="pa-error">{error}</p>}
    {!metadata ? <p role="status">Loading application settings…</p> : <>
      {mode === 'link' && <><form onSubmit={search} className="pa-search"><label className="pa-field">Find an existing account<input value={query} minLength={2} maxLength={120} required disabled={busy} onChange={e => { setQuery(e.target.value); setSelected(null) }} placeholder="Name, email or mobile" /></label><button disabled={busy} type="submit">Search</button></form>
        <div className="pa-results">{results.map(account => <label className="pa-result" key={account.id}><input type="radio" name="local-account" checked={selected?.id === account.id} disabled={busy || !account.active || (!!account.linkedConnectId && account.linkedConnectId !== person.id)} onChange={() => setSelected(account)} /><span><strong>{account.name}</strong><span>{account.email} · {account.mobile}</span><span>{account.role} · {!account.active ? 'Inactive' : account.linkedConnectId ? 'Already linked' : 'Available'}</span><small>{account.id}</small></span></label>)}{searched && !results.length && <p role="status">No accounts found. Try another name, email or mobile, or create a new account.</p>}{results.length === 25 && <p>Showing the first 25 matches. Refine your search if needed.</p>}</div>
      </>}
      <form onSubmit={save}>
        <fieldset disabled={busy} className="pa-form">
          {mode === 'create' && <>
            <p className="pa-help">Choose the local role carefully. Application roles and assigned projects determine this user's permissions.</p>
            <label className="pa-field">Name<input required minLength={3} maxLength={100} value={name} onChange={e => setName(e.target.value)} /></label>
            <label className="pa-field">Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
            <label className="pa-field">Mobile<input required pattern="[0-9]{10}" title="10-digit Indian mobile number" value={mobile} onChange={e => setMobile(e.target.value)} /></label>
            <label className="pa-field">Designation<input value={designation} onChange={e => setDesignation(e.target.value)} /></label>
            <label className="pa-field">Local role<select required value={role} onChange={e => setRole(e.target.value)}><option value="">Select role</option>{metadata.roles.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}</select></label>
            <label className="pa-field">Initial project password<input required type="password" autoComplete="new-password" minLength={8} maxLength={72} value={password} onChange={e => setPassword(e.target.value)} /></label>
            {!!metadata.projects.length && <fieldset className="pa-projects"><legend>Assigned projects</legend>{metadata.projects.map(project => {
              const id = project.projectId || project.id!
              const checked = projectIds.includes(id)
              return <div key={id}><label><input type={metadata.multipleProjects || metadata.memberships ? 'checkbox' : 'radio'} name="projects" checked={checked} onChange={e => setProjectIds(e.target.checked ? metadata.multipleProjects || metadata.memberships ? [...projectIds, id] : [id] : projectIds.filter(p => p !== id))} /> {project.name}</label>
                {checked && metadata.memberships && <div className="pa-membership"><span>Modules</span>{project.modules?.map(module => <label key={module}><input type="checkbox" checked={modules[id]?.includes(module) || false} onChange={e => setModules({ ...modules, [id]: e.target.checked ? [...(modules[id] || []), module] : (modules[id] || []).filter(m => m !== module) })} /> {module}</label>)}
                  <label className="pa-field">Reporting manager<select value={managers[id] || ''} onChange={e => setManagers({ ...managers, [id]: e.target.value })}><option value="">None</option>{metadata.reporting?.reportingManagers.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}</select></label>
                  <label className="pa-field">Reporting engineer<select value={engineers[id] || ''} onChange={e => setEngineers({ ...engineers, [id]: e.target.value })}><option value="">None</option>{metadata.reporting?.engineers.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}</select></label>
                </div>}
              </div>
            })}</fieldset>}
            {!metadata.projects.length && <p className="pa-help">Additional data and module permissions can be assigned in {names[projectKey]} after creation.</p>}
          </>}
          {mode === 'link' && selected && <div className="pa-review"><strong>Review account link</strong><p>Connect: {person.name} ({person.email})<br />{names[projectKey]}: {selected.name} ({selected.email || selected.mobile})<br />Local role: {selected.role}</p><p>Confirm these accounts belong to the same person. Existing project records and permissions will be preserved.</p></div>}
          <label className="pa-check"><input type="checkbox" checked={grantAccess} onChange={e => setGrantAccess(e.target.checked)} /> Enable this application in Connect</label>
          <div className="pa-actions"><button type="button" onClick={onClose}>Cancel</button><button type="submit" disabled={mode === 'link' && !selected}>{busy ? 'Saving…' : mode === 'link' ? 'Confirm account link' : 'Create and link account'}</button></div>
        </fieldset>
      </form>
    </>}
  </dialog>
}
