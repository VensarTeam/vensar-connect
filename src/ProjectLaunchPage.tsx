import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react'
import { availableProjects, type AvailableProject } from './auth'
import vensarLogo from './assets/vensar-logo.png'
import trackLogoDark from './assets/track-logo-dark.webp'
import trackLogoLight from './assets/track-logo-light.webp'
import vensarOffice from './assets/vensar-office.webp'
import { ConnectionSymbol } from './ConnectionSymbol'
import { projectDisplayName } from './project-names'
import './login/LoginScreen.css'
import './ProjectLaunchPage.css'

function launchDestination(project: AvailableProject): string | null {
  if (!project.project_url || project.launch_status === 'sso_not_configured') return null
  try {
    const base = new URL(project.project_url)
    if (base.protocol !== 'https:' && !(import.meta.env.DEV && base.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(base.hostname))) return null
    const destination = new URL('/connect/start', base)
    destination.searchParams.set('projectKey', project.project_key)
    return destination.href
  } catch { return null }
}

export function ProjectLaunchPage({ projectKey }: { projectKey: string }) {
  const [project, setProject] = useState<AvailableProject | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void availableProjects().then((projects) => {
      if (active) setProject(projects.find((item) => item.project_key === projectKey) ?? null)
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Could not load this project.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [projectKey])

  const destination = project && launchDestination(project)
  return (
    <main className="login-page login-page--default project-launch-page">
      <div className="login-default-technical-backdrop" aria-hidden="true" />
      <header className="login-standalone-logo">
        <span className="login-default-header-rail login-default-header-rail--left" aria-hidden="true"><span /></span>
        <span className="login-logo-frame"><img src={vensarLogo} alt="Vensar" /><span className="login-header-connect"><ConnectionSymbol /><img className="track-wordmark" src={trackLogoLight} alt="Track" /></span></span>
        <span className="login-default-header-rail login-default-header-rail--right" aria-hidden="true"><span /></span>
      </header>
      <div className="login-default-layout">
        <div className="login-shell">
          <section className="brand-panel" aria-label="Vensar Track">
            <div className="login-backdrop" aria-hidden="true"><div className="login-backdrop-slide" style={{ backgroundImage: `url(${vensarOffice})` }} /><span className="login-backdrop-wash" /></div>
            <div className="brand-content">
              <div className="login-default-brand-top"><span className="login-default-connect-wordmark"><ConnectionSymbol /><img className="track-wordmark" src={trackLogoDark} alt="Track" /></span></div>
              <div className="brand-message"><p className="brand-eyebrow"><span /> ONE SPACE FOR MANAGEMENT</p><h1>Ready to get to work?</h1><p className="brand-description">Your project workspace is one step away.</p></div>
            </div>
          </section>
          <section className="access-panel" aria-label="Open project">
            <div className="access-content project-launch-content">
              <div className="access-topline"><span className="access-badge"><ShieldCheck size={16} strokeWidth={1.8} /> SECURE MANAGEMENT ACCESS</span></div>
              <a className="back-button" href="/"><ArrowLeft size={16} /> Back to workspaces</a>
              <div className="access-heading"><h2>{loading ? 'Loading project…' : project ? projectDisplayName(project) : 'Project unavailable'}</h2><p>{project?.description || (loading ? 'Preparing your workspace.' : error || 'This project is not available to your account.')}</p></div>
              {destination ? <a className="primary-button project-launch-button" href={destination}><span>Go live</span><ArrowUpRight size={19} aria-hidden="true" /></a> : !loading && project && <p className="project-launch-unavailable" role="status">This project is not ready to open yet.</p>}
            </div>
          </section>
        </div>
        <aside className="login-default-preview project-launch-preview" aria-label="Project preview">
          <div className="login-default-preview-main">
            <img src={project?.background_image_url || vensarOffice} alt="" />
            <div className="login-default-preview-topline"><span className="login-default-preview-mark" /><span>PROJECTS IN MOTION</span></div>
            <div className="login-default-preview-caption"><span>VENSAR AT WORK</span><strong>{(project && projectDisplayName(project)) || 'Project workspace'}</strong></div>
          </div>
        </aside>
      </div>
    </main>
  )
}
