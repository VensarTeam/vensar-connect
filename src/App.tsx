import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { AuthApiError, SESSION_EXPIRED_EVENT, currentUser, heartbeat, resendLoginCode, signOut, startLogin, verifyLogin, type AuthenticatedUser, type LoginChallenge } from './auth'
import { LoginScreen } from './login/LoginScreen'
import type { LoginStep } from './login/types'
import { shuffleBackdropSlides } from './login/backdropSlides'
import { ProjectsPage } from './ProjectsPage'
import { ProjectLaunchPage } from './ProjectLaunchPage'
import { ControlPanel } from './ControlPanel'
import './AppTransitions.css'

type Step = LoginStep | 'dashboard' | 'control'

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function App() {
  const signingOutFromProject = new URLSearchParams(window.location.search).has('signout')
  const launchProjectKey = new URLSearchParams(window.location.search).get('launch')
  const operation = useRef(false)
  const sessionChannel = useRef<BroadcastChannel | null>(null)
  const [sessionCheck, setSessionCheck] = useState<'checking' | 'ready' | 'unavailable'>('checking')
  const [sessionWarning, setSessionWarning] = useState('')
  const [otpSeconds, setOtpSeconds] = useState(0)
  const [resendAt, setResendAt] = useState(0)
  const [step, setStep] = useState<Step>('credentials')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState<LoginChallenge | null>(null)
  const [resendSeconds, setResendSeconds] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [userName, setUserName] = useState<string | null>(null)
  const [userId, setUserId] = useState<string>()
  const [userRole, setUserRole] = useState<AuthenticatedUser['role'] | null>(null)
  const [activeBackdrop, setActiveBackdrop] = useState(0)
  const [backdropSlides] = useState(shuffleBackdropSlides)
  const reduceMotion = useReducedMotion()

  const clearSession = useCallback((message = '') => {
    setUserName(null); setUserRole(null); setStep('credentials')
    setUserId(undefined)
    setMobile(''); setPassword(''); setCode(''); setChallenge(null)
    setResendSeconds(0); setResendAt(0); setOtpSeconds(0)
    setShowPassword(false); setSessionWarning(''); setError(message)
  }, [])

  const applyUser = useCallback((user: AuthenticatedUser) => {
    setUserName(user.name); setUserRole(user.role); setStep('dashboard')
    setUserId(user.id)
    setChallenge(null); setPassword(''); setCode(''); setError(''); setSessionWarning('')
  }, [])

  useEffect(() => {
    let active = true
    if (signingOutFromProject) {
      void signOut().then(() => {
        if (!active) return
        clearSession()
        sessionChannel.current?.postMessage('signed-out')
        window.history.replaceState(null, '', '/')
        setSessionCheck('ready')
      }).catch(() => { if (active) setSessionCheck('unavailable') })
      return () => { active = false }
    }
    void currentUser().then(user => {
      if (!active) return
      if (user) applyUser(user)
      setSessionCheck('ready')
    }).catch(() => { if (active) setSessionCheck('unavailable') })
    return () => { active = false }
  }, [applyUser, clearSession, signingOutFromProject])

  async function retrySession() {
    setSessionCheck('checking')
    try {
      const user = await currentUser()
      if (user) applyUser(user)
      setSessionCheck('ready')
    } catch { setSessionCheck('unavailable') }
  }

  useEffect(() => {
    const expired = () => clearSession('Your session has expired. Sign in again.')
    window.addEventListener(SESSION_EXPIRED_EVENT, expired)
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('vensar-connect-session')
      sessionChannel.current = channel
      channel.onmessage = (event: MessageEvent<unknown>) => {
        if (event.data === 'signed-out') clearSession()
        if (event.data === 'signed-in') void currentUser().then(user => { if (user) applyUser(user) }).catch(() => {})
      }
    }
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, expired)
      sessionChannel.current?.close(); sessionChannel.current = null
    }
  }, [applyUser, clearSession])

  useEffect(() => {
    if (step !== 'dashboard' && step !== 'control') return
    let active = true
    let pending = false
    const refreshSession = () => {
      if (document.hidden || pending) return
      pending = true
      void currentUser().then(user => {
        if (!active) return
        if (!user) clearSession('Your session has expired. Sign in again.')
        else {
          setSessionWarning('')
          if (user.name !== userName || user.role !== userRole) applyUser(user)
        }
      }).catch(() => { if (active) setSessionWarning('Connection interrupted. Your session will be checked again when the service is available.') })
        .finally(() => { pending = false })
    }
    const timer = window.setInterval(refreshSession, 15000)
    window.addEventListener('focus', refreshSession)
    document.addEventListener('visibilitychange', refreshSession)
    return () => {
      active = false; window.clearInterval(timer)
      window.removeEventListener('focus', refreshSession)
      document.removeEventListener('visibilitychange', refreshSession)
    }
  }, [step, userName, userRole, clearSession, applyUser])

  useEffect(() => {
    if (reduceMotion || step === 'dashboard' || step === 'control') return
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveBackdrop((index) => (index + 1) % backdropSlides.length)
    }, 7500)
    return () => window.clearInterval(timer)
  }, [backdropSlides, reduceMotion, step])

  useEffect(() => {
    const nextImage = new Image()
    nextImage.src = backdropSlides[(activeBackdrop + 1) % backdropSlides.length].image
  }, [activeBackdrop, backdropSlides])

  useEffect(() => {
    if (step !== 'otp' || !challenge) return
    const update = () => {
      const now = Date.now()
      setResendSeconds(Math.max(0, Math.ceil((resendAt - now) / 1000)))
      setOtpSeconds(Math.max(0, Math.ceil((Date.parse(challenge.expiresAt) - now) / 1000)))
    }
    const timer = window.setInterval(update, 250)
    document.addEventListener('visibilitychange', update)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', update) }
  }, [step, challenge, resendAt])

  useEffect(() => {
    if (step !== 'success') return
    const timer = window.setTimeout(() => setStep('dashboard'), reduceMotion ? 0 : 750)
    return () => window.clearTimeout(timer)
  }, [step, reduceMotion])

  useEffect(() => {
    document.title = step === 'control' ? 'Control panel | Vensar Connect' : step === 'dashboard' ? (launchProjectKey ? 'Open project | Vensar Connect' : 'Projects & Services | Vensar Connect') : 'Sign in | Vensar Connect'
  }, [step, launchProjectKey])

  useEffect(() => {
    if (step !== 'dashboard' && step !== 'control') return
    void heartbeat().catch(() => {})
    const timer = window.setInterval(() => {
      if (!document.hidden) void heartbeat().catch(() => {})
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [step])

  async function handleCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (operation.current || sessionCheck !== 'ready') return
    setError('')

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }
    if (!password) {
      setError('Enter your password.')
      return
    }

    operation.current = true
    setBusy(true)
    try {
      const nextChallenge = await startLogin('+91' + mobile, password)
      setChallenge(nextChallenge)
      setResendSeconds(nextChallenge.resendAfterSeconds)
      setResendAt(Date.now() + nextChallenge.resendAfterSeconds * 1000)
      setOtpSeconds(Math.max(0, Math.ceil((Date.parse(nextChallenge.expiresAt) - Date.now()) / 1000)))
      setPassword('')
      setShowPassword(false)
      setCode('')
      setStep('otp')
    } catch (requestError) {
      if (requestError instanceof AuthApiError && requestError.retryAfterSeconds > 0) {
        setResendSeconds(requestError.retryAfterSeconds); setResendAt(Date.now() + requestError.retryAfterSeconds * 1000)
      }
      setError(errorText(requestError))
    } finally {
      operation.current = false
      setBusy(false)
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (operation.current || sessionCheck !== 'ready') return
    setError('')
    if (!challenge || Date.parse(challenge.expiresAt) <= Date.now()) {
      setError('Your code has expired. Start sign in again.')
      return
    }
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit verification code.')
      return
    }

    operation.current = true
    setBusy(true)
    try {
      const user = await verifyLogin(challenge.challengeId, code)
      setUserName(user.name)
      setUserId(user.id)
      setUserRole(user.role)
      setCode('')
      setChallenge(null)
      setStep('success')
      sessionChannel.current?.postMessage('signed-in')
    } catch (requestError) {
      if (requestError instanceof AuthApiError && requestError.restartRequired) { setStep('credentials'); setChallenge(null); setPassword(''); setCode('') }
      setCode('')
      setError(errorText(requestError))
    } finally {
      operation.current = false
      setBusy(false)
    }
  }

  async function handleResend() {
    if (!challenge || resendSeconds > 0 || operation.current || Date.parse(challenge.expiresAt) <= Date.now()) return
    setError('')
    operation.current = true
    setBusy(true)
    try {
      const nextChallenge = await resendLoginCode(challenge.challengeId)
      setChallenge(nextChallenge)
      setResendSeconds(nextChallenge.resendAfterSeconds)
      setResendAt(Date.now() + nextChallenge.resendAfterSeconds * 1000)
      setOtpSeconds(Math.max(0, Math.ceil((Date.parse(nextChallenge.expiresAt) - Date.now()) / 1000)))
      setCode('')
    } catch (requestError) {
      if (requestError instanceof AuthApiError && requestError.restartRequired) { setStep('credentials'); setChallenge(null); setPassword(''); setCode('') }
      if (requestError instanceof AuthApiError && requestError.retryAfterSeconds > 0) {
        setResendSeconds(requestError.retryAfterSeconds); setResendAt(Date.now() + requestError.retryAfterSeconds * 1000)
      }
      setError(errorText(requestError))
    } finally {
      operation.current = false
      setBusy(false)
    }
  }

  function returnToCredentials() {
    if (operation.current) return
    setStep('credentials')
    setChallenge(null)
    setPassword('')
    setCode('')
    setError('')
  }

  async function handleSignOut() {
    await signOut()
    clearSession()
    sessionChannel.current?.postMessage('signed-out')
  }

  if (sessionCheck !== 'ready') return (
    <main className="login-session-check" aria-busy={sessionCheck === 'checking'}>
      <div className="login-session-status" role="status">
        <h1>Vensar Connect</h1>
        <p>{sessionCheck === 'checking' ? 'Checking your sign-in session…' : 'The sign-in service could not be reached. Check your connection and try again.'}</p>
        {sessionCheck === 'unavailable' && <button className="primary-button" type="button" onClick={() => { void retrySession() }}>Try again</button>}
      </div>
    </main>
  )

  return (
    <>
      {sessionWarning && <p className="session-connection-notice" role="status">{sessionWarning}</p>}
      <div className="app-stage">
        <AnimatePresence mode="sync" initial={false}>
          {step === 'dashboard' ? (
            launchProjectKey ? <ProjectLaunchPage key={launchProjectKey} projectKey={launchProjectKey} /> : <ProjectsPage key="projects" userName={userName} userRole={userRole} onOpenControlPanel={() => setStep('control')} onSignOut={handleSignOut} reduceMotion={Boolean(reduceMotion)} />
          ) : step === 'control' ? (
            userRole === 'admin' || userRole === 'developer'
              ? <ControlPanel key="control" userId={userId} userName={userName} role={userRole} onBack={() => setStep('dashboard')} onSignOut={handleSignOut} />
              : <ProjectsPage key="projects" userName={userName} userRole={userRole} onOpenControlPanel={() => setStep('control')} onSignOut={handleSignOut} reduceMotion={Boolean(reduceMotion)} />
          ) : (
            <LoginScreen
              key="sign-in"
              step={step}
              mobile={mobile} setMobile={setMobile}
              password={password} setPassword={setPassword}
              showPassword={showPassword} setShowPassword={setShowPassword}
              code={code} setCode={setCode}
              challenge={challenge} resendSeconds={resendSeconds} otpSeconds={otpSeconds}
              busy={busy} error={error} setError={setError}
              backdropSlides={backdropSlides} activeBackdrop={activeBackdrop} setActiveBackdrop={setActiveBackdrop}
              reduceMotion={Boolean(reduceMotion)}
              onCredentials={handleCredentials} onVerify={handleVerify}
              onResend={handleResend} onBack={returnToCredentials}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

export default App
