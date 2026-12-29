import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Route,
  ChevronDown,
  Clock3,
  Droplet,
  Factory,
  HardDrive,
  LogOut,
  Power,
  Pickaxe,
  Settings2,
  Search,
  Sun,
  TrainFront,
  Truck,
  Waves,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import vensarLogo from './assets/vensar-logo.png'
import trackLogoLight from './assets/track-logo-light.webp'
import vensarMark from './assets/vensar-mark.png'
import irritrackLogo from './assets/irritrack-logo.webp'
import railTrackLogo from './assets/railtrack-logo.webp'
import powertrackLogo from './assets/powertrack-logo-railgrid-style.png'
import fleetTrackLogo from './assets/fleettrack-logo.webp'
import mineTrackLogo from './assets/minetrack-logo.webp'
import roadTrackLogo from './assets/roadtrack-logo.webp'
import hydroTrackLogo from './assets/hydrotrack-logo.webp'
import waterTrackLogo from './assets/watertrack-logo.webp'
import tunnelTrackLogo from './assets/tunneltrack-logo.webp'
import roadLinkIcon from './assets/roadlink-icon.png'
import solarEnergyLogo from './assets/solar-energy-logo-transparent.png'
import vDriveBrandArt from './assets/vdrive-by-vensar-splash11.png'
import { ConnectionSymbol } from './ConnectionSymbol'
import { projectDisplayName } from './project-names'
import { Tagline } from './Tagline'
import { HydropowerIcon, TunnelIcon } from './project-icons'
import { availableProjects, type AvailableProject } from './auth'
import { subscribeToProjectReturn } from './project-navigation'
import './ProjectsPage.css'

const connectionNodes = [
  { x: 110, y: 18, color: '#86a8b9' },
  { x: 184, y: 58, color: '#b9937e' },
  { x: 184, y: 152, color: '#8ea6b8' },
  { x: 110, y: 200, color: '#b9937e' },
  { x: 36, y: 152, color: '#8ea6b8' },
  { x: 36, y: 58, color: '#86a8b9' },
]

type ProjectService = {
  launchStatus?: AvailableProject['launch_status'] | 'in_progress'
  name: string
  key: string
  category: string
  description: string
  keywords?: string
  url?: string
  logoUrl?: string
  backgroundImageUrl?: string
  tone: string
  icon: LucideIcon
}

function projectUrl(value: string | undefined): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || (import.meta.env.DEV && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)) ? url.href : undefined
  } catch {
    return undefined
  }
}

function projectLaunchUrl(service: ProjectService): string | undefined {
  if (!service.url || service.launchStatus === 'in_progress') return undefined
  const destination = new URL('/connect/start', service.url)
  destination.searchParams.set('projectKey', service.key)
  return destination.href
}

function projectEntryUrl(service: ProjectService): string | undefined {
  const launchPages = ['irritrack', 'railgrid', 'solar-energy', 'v-drive', 'powertrack', 'cetp-pali']
  if (launchPages.includes(service.key) && projectLaunchUrl(service)) {
    return new URL('/connect/launch', service.url).href
  }
  return undefined
}

const services: ProjectService[] = [
  { name: 'IrriTrack', key: 'irritrack', category: 'WATER & IRRIGATION', description: 'Water and irrigation projects.', url: projectUrl(import.meta.env.VITE_IRRITRACK_URL), tone: 'water', icon: Waves },
  { name: 'RailTrack', key: 'railgrid', category: 'RAILWAYS', description: 'Rail and metro workspaces.', keywords: 'RailGrid Vande Bharat train railway', url: projectUrl(import.meta.env.VITE_RAILGRID_URL), tone: 'rail', icon: TrainFront },
  { name: 'Solar Energy', key: 'solar-energy', category: 'RENEWABLE ENERGY', description: 'Solar energy projects.', url: projectUrl(import.meta.env.VITE_SOLAR_ENERGY_URL || 'https://solar-energy.vensar.in'), tone: 'solar', icon: Sun },
  { name: 'V Drive', key: 'v-drive', category: 'SHARED WORKSPACE', description: 'Cloud storage for your work.', url: projectUrl(import.meta.env.VITE_V_DRIVE_URL), tone: 'violet', icon: HardDrive },
  { name: 'PowerTrack', key: 'powertrack', category: 'POWER & ENERGY', description: 'Power and energy projects.', url: projectUrl(import.meta.env.VITE_POWERTRACK_URL), tone: 'power', icon: Zap },
  { name: 'CETP Pali', key: 'cetp-pali', category: 'TREATMENT', description: 'The Pali treatment project.', url: projectUrl(import.meta.env.VITE_CETP_PALI_URL), tone: 'copper', icon: Factory },
  { name: 'FleetTrack', key: 'fleet-on', category: 'FLEET MANAGEMENT', description: 'Vehicle assets management.', keywords: 'FleetOn', launchStatus: 'in_progress', tone: 'fleet', icon: Truck },
  { name: 'MineTrack', key: 'mines-track', category: 'MINING', description: 'Mining operations and site tracking.', keywords: 'Mines Track MinesTrack', launchStatus: 'in_progress', tone: 'mining', icon: Pickaxe },
  { name: 'RoadTrack', key: 'roadlink', category: 'ROADS', description: 'Roads and highways projects.', keywords: 'RoadLink', url: projectUrl('https://roads.vensar.in'), launchStatus: 'in_progress', tone: 'roads', icon: Route },
  { name: 'HydroTrack', key: 'hydrotrack', category: 'HYDROPOWER', description: 'Hydropower projects.', keywords: 'hydro dam power', launchStatus: 'in_progress', tone: 'hydro', icon: HydropowerIcon },
  { name: 'WaterTrack', key: 'watertrack', category: 'WATER SUPPLY', description: 'Water supply projects.', keywords: 'pipeline treatment', launchStatus: 'in_progress', tone: 'supply', icon: Droplet },
  { name: 'TunnelTrack', key: 'tunneltrack', category: 'TUNNELS', description: 'Tunnel construction projects.', keywords: 'tunnelling underground', launchStatus: 'in_progress', tone: 'tunnel', icon: TunnelIcon },
]

// Wordmarks cropped to their artwork, so they share one size rule.
const trackLogos: Record<string, string> = {
  railgrid: railTrackLogo, 'fleet-on': fleetTrackLogo, 'mines-track': mineTrackLogo, roadlink: roadTrackLogo,
  hydrotrack: hydroTrackLogo, watertrack: waterTrackLogo, tunneltrack: tunnelTrackLogo,
}

const upcomingServices = services.filter((service) => service.launchStatus === 'in_progress')

type ActiveDialog = { type: 'signOut' } | { type: 'project'; service: ProjectService }

function ProjectWordmark({ service }: { service: ProjectService }) {
  const trackLogo = trackLogos[service.key]
  if (trackLogo) {
    return <span className="projects-wordmark projects-wordmark-track"><img src={trackLogo} alt={service.name} /></span>
  }
  if (service.key === 'irritrack') {
    return <span className="projects-wordmark projects-wordmark-irritrack"><img src={irritrackLogo} alt="IrriTrack" /></span>
  }
  if (service.key === 'powertrack') {
    return <span className="projects-wordmark projects-wordmark-powertrack"><img src={powertrackLogo} alt="PowerTrack" /></span>
  }
  if (service.key === 'v-drive') {
    return <span className="projects-wordmark projects-wordmark-vdrive" aria-label="V Drive"><span className="projects-wordmark-vdrive-icon" aria-hidden="true"><img src={vDriveBrandArt} alt="" /></span><span aria-hidden="true">DRIVE</span></span>
  }
  if (service.key === 'solar-energy') {
    return <span className="projects-wordmark projects-wordmark-solar"><img src={solarEnergyLogo} alt="Solar Energy" /></span>
  }
  if (service.logoUrl) return <ExternalProjectWordmark service={service} />
  return <ProjectTextWordmark name={service.name} />
}

function ExternalProjectWordmark({ service }: { service: ProjectService }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <ProjectTextWordmark name={service.name} />
  return <span className="projects-wordmark projects-wordmark-external"><img src={service.logoUrl} alt={service.name} onError={() => setFailed(true)} /></span>
}

function ProjectTextWordmark({ name }: { name: string }) {
  return (
    <span className="projects-wordmark projects-wordmark-text" aria-label={name}>
      <span aria-hidden="true">{name.slice(0, 1)}</span>{name.slice(1).toUpperCase()}
    </span>
  )
}

type ProjectsPageProps = {
  userName: string | null
  userRole: 'admin' | 'developer' | 'management' | null
  onOpenControlPanel: () => void
  onSignOut: () => Promise<void>
  reduceMotion: boolean
}

export function ProjectsPage({ userName, userRole, onOpenControlPanel, onSignOut, reduceMotion }: ProjectsPageProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeDialog, setActiveDialog] = useState<ActiveDialog | null>(null)
  const [dialogError, setDialogError] = useState('')
  const [dialogBusy, setDialogBusy] = useState(false)
  const [directory, setDirectory] = useState<Map<string, AvailableProject>>(new Map())
  const [directoryLoading, setDirectoryLoading] = useState(true)
  const [directoryError, setDirectoryError] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const signOutRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLElement>(null)
  const dialogCloseRef = useRef<HTMLButtonElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const fullName = userName?.trim()
  const avatarInitial = fullName?.replace(/^(?:mr|mrs|ms|miss|dr|prof)\.?\s+/i, '').charAt(0).toUpperCase() || 'V'
  const normalizedQuery = query.trim().toLowerCase()
  const visibleServices = Array.from(directory.values()).map((project): ProjectService => {
    const existing = services.find((service) => service.key === project.project_key)
    const inProgress = existing?.launchStatus === 'in_progress'
    return {
      ...(existing || {
        key: project.project_key, tone: 'custom', icon: BriefcaseBusiness,
        keywords: '', name: project.project_name, category: 'WORKSPACE', description: 'Project workspace.',
      }),
      name: projectDisplayName(project),
      launchStatus: inProgress ? 'in_progress' as const : project.launch_status,
      category: project.category?.toUpperCase() || existing?.category || 'WORKSPACE',
      description: (project.project_key === 'v-drive' && project.description === 'A connected place for your work.') ||
        (project.project_key === 'fleet-on' && ['Fleet operations platform under development.', 'Vehicle and asset management platform.'].includes(project.description || ''))
        ? existing?.description || 'Project workspace.'
        : project.description || existing?.description || 'Project workspace.',
      url: inProgress ? undefined : projectUrl(project.project_url || undefined),
      logoUrl: projectUrl(project.logo_url || undefined),
      backgroundImageUrl: projectUrl(project.background_image_url || undefined),
    }
  })
  if (!directoryLoading && !directoryError) {
    visibleServices.push(...upcomingServices.filter((service) => !directory.has(service.key)))
  }
  const matchingServices = visibleServices
    .map((service, index) => ({ service, index }))
    .filter(({ service }) => !normalizedQuery || [service.name, service.category, service.description, service.keywords ?? '']
      .some((value) => value.toLowerCase().includes(normalizedQuery)))

  useEffect(() => {
    let active = true
    void availableProjects().then((projects) => {
      if (active) setDirectory(new Map((projects || []).map((project) => [project.project_key, project])))
    }).catch((error: unknown) => {
      if (active) setDirectoryError(error instanceof Error ? error.message : 'Could not load your workspaces.')
    }).finally(() => { if (active) setDirectoryLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    signOutRef.current?.focus()
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!activeDialog) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => dialogCloseRef.current?.focus())
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
    }
  }, [activeDialog])

  function closeDialog() {
    setActiveDialog(null)
    setDialogError('')
    requestAnimationFrame(() => returnFocusRef.current?.focus())
  }

  useEffect(() => subscribeToProjectReturn(window, () => {
    setDialogBusy(false)
    setDialogError('')
    setActiveDialog(null)
    requestAnimationFrame(() => returnFocusRef.current?.focus())
  }), [])

  function goLive(service: ProjectService) {
    if (!service.url || dialogBusy) return
    setDialogError('')
    setDialogBusy(true)
    try {
      const destination = projectLaunchUrl(service)
      if (!destination) return
      window.location.assign(destination)
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'Could not open this project.')
      setDialogBusy(false)
    }
  }

  async function confirmSignOut() {
    if (dialogBusy) return
    setDialogError('')
    setDialogBusy(true)
    try { await onSignOut(); setActiveDialog(null) }
    catch (error) {
      setDialogError(error instanceof Error ? error.message : 'Could not sign out.')
      setDialogBusy(false)
    }
  }

  function handleDialogKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeDialog()
    }
    if (event.key !== 'Tab') return
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')
    if (!focusable?.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
  return (
    <motion.main
      className="projects-page"
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .995 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: .99 }}
      transition={{ duration: reduceMotion ? 0 : .6, ease: [.22, 1, .36, 1] }}
    >
      <div className="projects-layout" inert={activeDialog !== null}>
        <header className="projects-header">
          <div className="projects-profile" ref={menuRef}>
            <button
              ref={triggerRef}
              className={`projects-profile-trigger${menuOpen ? ' is-open' : ''}`}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="projects-account-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="projects-avatar" aria-hidden="true">{avatarInitial}</span>
              <span className="projects-profile-text"><small>YOUR ACCOUNT</small><strong>{fullName ? <><span className="projects-profile-welcome">Welcome, </span>{fullName}</> : 'Welcome'}</strong></span>
              <ChevronDown className="projects-profile-chevron" size={17} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  id="projects-account-menu"
                  className="projects-account-menu"
                  role="menu"
                  initial={reduceMotion ? false : { opacity: 0, y: -8, scale: .97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: .97 }}
                  transition={{ duration: reduceMotion ? 0 : .18 }}
                >
                  <div className="projects-menu-person"><span className="projects-menu-avatar" aria-hidden="true">{avatarInitial}</span><span><strong>{fullName || 'Vensar team member'}</strong><small>Vensar Track account</small></span></div>
                  <div className="projects-menu-rule" />
                  {(userRole === 'admin' || userRole === 'developer') && <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onOpenControlPanel() }}><Settings2 size={17} strokeWidth={1.8} aria-hidden="true" />Control panel</button>}
                  <button ref={signOutRef} type="button" role="menuitem" onClick={() => { returnFocusRef.current = triggerRef.current; setMenuOpen(false); setActiveDialog({ type: 'signOut' }) }}><LogOut size={17} strokeWidth={1.8} aria-hidden="true" />Sign out</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button className="projects-header-signout" type="button" aria-label="Sign out" title="Sign out" onClick={(event) => { returnFocusRef.current = event.currentTarget; setActiveDialog({ type: 'signOut' }) }}><Power size={18} strokeWidth={1.8} aria-hidden="true" /></button>
        </header>

        <motion.section
          className="projects-hero"
          aria-labelledby="projects-heading"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : .55, delay: reduceMotion ? 0 : .08, ease: [.22, 1, .36, 1] }}
        >
          <div className="projects-hero-photo" aria-hidden="true" />
          <div className="projects-hero-network" aria-hidden="true">
            <svg viewBox="0 0 220 220" focusable="false">
              {connectionNodes.map(({ x, y, color }, index) => {
                const style = { '--node-color': color } as CSSProperties
                const begin = `${index * .9}s`
                return (
                  <g key={`${x}-${y}`} style={style}>
                    <line className="projects-network-link" x1="110" y1="110" x2={x} y2={y} />
                    <circle className="projects-network-halo" cx={x} cy={y} r="7" opacity="0">
                      {!reduceMotion && <>
                        <animate attributeName="r" values="7;7;9;20;20" keyTimes="0;.16;.17;.28;1" dur="6.4s" begin={begin} repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0;0;.65;0;0" keyTimes="0;.16;.17;.28;1" dur="6.4s" begin={begin} repeatCount="indefinite" />
                      </>}
                    </circle>
                    <circle className="projects-network-node" cx={x} cy={y} r="7">
                      {!reduceMotion && <animate attributeName="r" values="7;7;10;7;7" keyTimes="0;.16;.19;.26;1" dur="6.4s" begin={begin} repeatCount="indefinite" />}
                    </circle>
                    {!reduceMotion && <circle className="projects-network-signal" cx="0" cy="0" r="4" opacity="0">
                      <animateMotion path={`M 110 110 L ${x} ${y}`} keyPoints="0;0;1;1" keyTimes="0;.03;.16;1" calcMode="linear" dur="6.4s" begin={begin} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.03;.05;.16;.20;1" dur="6.4s" begin={begin} repeatCount="indefinite" />
                    </circle>}
                  </g>
                )
              })}
            </svg>
            <span className="projects-network-core"><img src={vensarMark} alt="" /></span>
          </div>
          <div className="projects-hero-content">
            <Tagline id="projects-heading" />
            <div className="projects-hero-brand" aria-label="Vensar Track">
              <img src={vensarLogo} alt="Vensar" />
              <span className="projects-brand-product"><ConnectionSymbol /><img className="track-wordmark" src={trackLogoLight} alt="Track" /></span>
            </div>
          </div>
        </motion.section>

        <section className="projects-services" aria-labelledby="services-heading">
          <motion.div
            className="projects-section-heading"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : .5, delay: reduceMotion ? 0 : .16, ease: [.22, 1, .36, 1] }}
          >
            <div>
              <span className="projects-section-kicker">YOUR WORKSPACES</span>
              <h2 id="services-heading">Projects &amp; services</h2>
            </div>
            <div className="projects-search">
              <Search size={17} strokeWidth={1.9} aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                aria-label="Search projects and services"
                placeholder="Search workspaces"
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); searchRef.current?.focus() }}><X size={15} aria-hidden="true" /></button>}
            </div>
          </motion.div>

          <div className="projects-grid">
            {matchingServices.map(({ service, index }) => {
              const Icon = service.icon
              const launchUrl = projectEntryUrl(service)
              return (
                <motion.article
                  className={`projects-card projects-card-${service.tone}`}
                  key={service.name}
                  layout={!reduceMotion}
                  initial={reduceMotion || normalizedQuery ? false : { opacity: 0, y: 22, scale: .97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: reduceMotion ? 0 : .56, delay: reduceMotion || normalizedQuery ? 0 : .24 + index * .07, ease: [.22, 1, .36, 1] }}
                >
                  <span className="projects-card-media" style={service.backgroundImageUrl ? { backgroundImage: `url("${service.backgroundImageUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined} aria-hidden="true" />
                  <span className="projects-card-icon">{service.key === 'roadlink' ? <img src={roadLinkIcon} alt="" /> : <Icon size={24} strokeWidth={1.75} aria-hidden="true" />}</span>
                  <div className="projects-card-copy">
                    <span className="projects-card-category">{service.category}</span>
                    <h3><ProjectWordmark service={service} /></h3>
                    <p>{service.description}</p>
                  </div>
                  <span className="projects-card-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className={`projects-card-open${service.launchStatus === 'in_progress' ? ' projects-card-open-progress' : ''}`} aria-hidden="true">{service.launchStatus === 'in_progress' ? <>In progress <Clock3 size={14} strokeWidth={1.9} /></> : <>Explore <ArrowUpRight size={14} strokeWidth={1.9} /></>}</span>
                  {launchUrl ? (
                    <a
                      className="projects-card-action"
                      href={launchUrl}
                      aria-label={`Open ${service.name}`}
                      onContextMenu={(event) => {
                        event.preventDefault()
                        window.open(launchUrl, '_blank', 'noopener,noreferrer')
                      }}
                    />
                  ) : (
                    <button
                      className="projects-card-action"
                      type="button"
                      aria-label={service.launchStatus === 'in_progress' ? `View ${service.name} progress` : `Explore ${service.name}`}
                      aria-haspopup="dialog"
                      onClick={(event) => { returnFocusRef.current = event.currentTarget; setActiveDialog({ type: 'project', service }) }}
                    />
                  )}
                </motion.article>
              )
            })}
            {matchingServices.length === 0 && (
              <div className="projects-empty" role="status">
                <span className="projects-empty-icon"><Search size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                <h3>{directoryLoading ? 'Loading workspaces' : directoryError ? 'Workspaces unavailable' : normalizedQuery ? 'No matching workspaces' : 'No workspaces assigned'}</h3>
                <p>{directoryLoading ? 'Finding your projects and services.' : directoryError || (normalizedQuery ? 'Try a different project or service name.' : 'Your projects will appear here when access is granted.')}</p>
                {normalizedQuery && !directoryLoading && !directoryError && <button type="button" onClick={() => { setQuery(''); searchRef.current?.focus() }}>Clear search</button>}
              </div>
            )}
          </div>
        </section>

        <footer className="projects-footer">
          <span>© {new Date().getFullYear()} Vensar Constructions Company Limited</span>
          <span>Made for the work ahead.</span>
        </footer>
      </div>
      {createPortal(
        <AnimatePresence>
          {activeDialog && (
            <motion.div
              className="projects-dialog-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : .2 }}
              onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialog() }}
            >
              <motion.section
                ref={dialogRef}
                className={`projects-dialog${activeDialog.type === 'project' ? ' projects-dialog-project' : ' projects-dialog-signout'}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="projects-dialog-title"
                aria-describedby="projects-dialog-description"
                initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: .97 }}
                transition={{ duration: reduceMotion ? 0 : .28, ease: [.22, 1, .36, 1] }}
                onKeyDown={handleDialogKeyDown}
              >
                {activeDialog.type === 'project' ? (
                  <>
                    <div className={`projects-dialog-visual projects-card-${activeDialog.service.tone}`}>
                      <span className="projects-card-media" style={activeDialog.service.backgroundImageUrl ? { backgroundImage: `url("${activeDialog.service.backgroundImageUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined} aria-hidden="true" />
                      <span className="projects-dialog-visual-wash" aria-hidden="true" />
                      <span className="projects-dialog-visual-wordmark"><ProjectWordmark service={activeDialog.service} /></span>
                      <span className="projects-dialog-visual-kicker">PROJECT WORKSPACE</span>
                      <button ref={dialogCloseRef} className="projects-dialog-close" type="button" aria-label="Close project preview" onClick={closeDialog}><X size={18} strokeWidth={1.8} /></button>
                    </div>
                    <div className="projects-dialog-body">
                      <span className="projects-dialog-category">{activeDialog.service.category}</span>
                      <h2 id="projects-dialog-title">{activeDialog.service.launchStatus === 'in_progress' ? `${activeDialog.service.name} is in progress` : `Go live with ${activeDialog.service.name}?`}</h2>
                      <p id="projects-dialog-description">{activeDialog.service.description}</p>
                      {!activeDialog.service.url && <p id="project-launch-status" className="projects-dialog-note" role="status">{
                        activeDialog.service.launchStatus === 'in_progress'
                          ? `The ${activeDialog.service.name} website is under development. It will be available here when it is ready.`
                          : activeDialog.service.launchStatus === 'sso_not_configured'
                          ? 'Single sign-on setup is incomplete for this workspace.'
                          : activeDialog.service.launchStatus === 'url_not_configured'
                            ? 'The website address has not been configured for this workspace.'
                            : 'This workspace is not connected to Vensar Track yet.'
                      }</p>}
                      {dialogError && <p className="projects-dialog-note" role="alert">{dialogError}</p>}
                      <div className="projects-dialog-actions">
                        <button className="projects-dialog-secondary" type="button" onClick={closeDialog}>{activeDialog.service.launchStatus === 'in_progress' ? 'Close' : 'Not now'}</button>
                        {activeDialog.service.launchStatus === 'in_progress' ? null : activeDialog.service.url ? (
                          <button className="projects-dialog-primary" type="button" disabled={dialogBusy} onClick={() => goLive(activeDialog.service)}>{dialogBusy ? 'Opening…' : 'Go live'} <ArrowUpRight size={17} strokeWidth={1.9} /></button>
                        ) : (
                          <button className="projects-dialog-primary" type="button" disabled aria-describedby="project-launch-status">Go live <ArrowUpRight size={17} strokeWidth={1.9} /></button>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="projects-dialog-body">
                    <button ref={dialogCloseRef} className="projects-dialog-close" type="button" aria-label="Close sign out confirmation" onClick={closeDialog}><X size={18} strokeWidth={1.8} /></button>
                    <span className="projects-dialog-signout-icon"><LogOut size={23} strokeWidth={1.75} aria-hidden="true" /></span>
                    <span className="projects-dialog-category">VENSAR TRACK</span>
                    <h2 id="projects-dialog-title">Sign out?</h2>
                    <p id="projects-dialog-description">You’ll return to the Vensar Track sign in page.</p>
                    {dialogError && <p className="projects-dialog-note" role="alert">{dialogError}</p>}
                    <div className="projects-dialog-actions">
                      <button className="projects-dialog-secondary" type="button" onClick={closeDialog}>Stay signed in</button>
                      <button className="projects-dialog-primary" type="button" disabled={dialogBusy} onClick={() => { void confirmSignOut() }}>{dialogBusy ? 'Signing out…' : 'Sign out'} <ArrowUpRight size={17} strokeWidth={1.9} /></button>
                    </div>
                  </div>
                )}
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </motion.main>
  )
}
