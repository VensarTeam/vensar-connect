import { normalizeIndianMobile } from '../auth-client'
import { type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Network, Route, ShieldCheck, Smartphone, TrainFront, Factory, Waves, Zap } from 'lucide-react'
import vensarLogo from '../assets/vensar-logo.png'
import { ConnectionSymbol } from '../ConnectionSymbol'
import type { LoginChallenge } from '../auth'
import { backdropSlides } from './backdropSlides'
import '../App.css'

export type LoginStep = 'credentials' | 'otp' | 'success'

function countdownLabel(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return String(minutes).padStart(2, '0') + ':' + String(remainder).padStart(2, '0')
}

export type LoginScreenProps = {
  step: LoginStep
  mobile: string
  setMobile: Dispatch<SetStateAction<string>>
  password: string
  setPassword: Dispatch<SetStateAction<string>>
  showPassword: boolean
  setShowPassword: Dispatch<SetStateAction<boolean>>
  code: string
  setCode: Dispatch<SetStateAction<string>>
  challenge: LoginChallenge | null
  resendSeconds: number
  otpSeconds: number
  busy: boolean
  error: string
  setError: Dispatch<SetStateAction<string>>
  activeBackdrop: number
  setActiveBackdrop: Dispatch<SetStateAction<number>>
  reduceMotion: boolean
  onCredentials: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onVerify: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onResend: () => Promise<void>
  onBack: () => void
}

export function LoginScreen({
  variant = 'classic',
  step, mobile, setMobile, password, setPassword, showPassword, setShowPassword,
  code, setCode, challenge, resendSeconds, otpSeconds, busy, error, setError,
  activeBackdrop, setActiveBackdrop, reduceMotion,
  onCredentials: handleCredentials, onVerify: handleVerify,
  onResend: handleResend, onBack: returnToCredentials,
}: LoginScreenProps & { variant?: 'classic' | 'option-b' | 'option-c' }) {
  const isOptionC = variant === 'option-c'
  const entrance = {
    initial: { opacity: 0, y: reduceMotion ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduceMotion ? 0 : -12 },
    transition: { duration: reduceMotion ? 0 : 0.35 },
  }

  const backdrop = (
    <div className="login-backdrop" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div
          key={backdropSlides[activeBackdrop].image}
          className="login-backdrop-slide"
          style={{ backgroundImage: `url(${backdropSlides[activeBackdrop].image})` }}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 1.4, ease: 'easeInOut' }}
        />
      </AnimatePresence>
      <span className="login-backdrop-wash" />
    </div>
  )

  return (
    <motion.main
      key="sign-in"
      className={`login-page${variant !== 'classic' ? ` login-page--${variant}` : ''}`}
      exit={reduceMotion ? undefined : { opacity: 0, y: -20, scale: .97, filter: 'blur(8px)' }}
      transition={{ duration: reduceMotion ? 0 : .45, ease: [.4, 0, .2, 1] }}
    >
      {!isOptionC && backdrop}
      {isOptionC && <div className="login-standalone-logo"><img src={vensarLogo} alt="Vensar" /></div>}
      <div className="login-shell">
        <section className="brand-panel" aria-label="Vensar Connect">
          {isOptionC && backdrop}
          <div className="brand-content">
            {!isOptionC && <div className="brand-header">
              <span className="brand-logo-frame"><img src={vensarLogo} alt="Vensar" /></span>
              <span className="brand-one">
                <ConnectionSymbol />
                <span>CONNECT</span>
              </span>
              <div className="brand-slide-dots" role="group" aria-label="Background photographs">
                {backdropSlides.map((slide, index) => (
                  <button
                    key={slide.label}
                    type="button"
                    className={`brand-slide-dot${activeBackdrop === index ? ' is-active' : ''}`}
                    aria-label={`Show ${slide.label} photograph`}
                    aria-current={activeBackdrop === index ? 'true' : undefined}
                    onClick={() => setActiveBackdrop(index)}
                  />
                ))}
              </div>
            </div>}

            <motion.div
              className="brand-message"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.12 }}
            >
              <p className="brand-eyebrow"><span /> ONE SPACE FOR MANAGEMENT</p>
              <h1>One login.<br /><em>Every Vensar project.</em></h1>
              <p className="brand-description">A clear path to the people, projects and decisions moving Vensar forward.</p>
            </motion.div>

            {!isOptionC && <div className="project-chain" aria-label="Vensar project areas connecting through Vensar Connect">
              <span className="chain-track" aria-hidden="true"><span className="chain-signal" /></span>
              <div className="chain-item"><span className="chain-node"><Route size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Roads &<br />Highways</span></div>
              <div className="chain-item"><span className="chain-node"><TrainFront size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Rail &<br />Metro</span></div>
              <div className="chain-item"><span className="chain-node"><Factory size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Industrial<br />Buildings</span></div>
              <div className="chain-item"><span className="chain-node"><Waves size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Irrigation<br />& Water</span></div>
              <div className="chain-item"><span className="chain-node"><Zap size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Mining &<br />Power</span></div>
              <div className="chain-item chain-item-hub"><span className="chain-node"><Network size={17} strokeWidth={1.8} aria-hidden="true" /></span><span>Vensar<br />Connect</span></div>
            </div>}
          </div>
        </section>

        <section className={`access-panel${step === 'otp' ? ' access-panel-otp' : ''}`} aria-label="Employee sign in">
          <div className="access-content">
            <div className="access-topline">
              <span className="access-badge"><ShieldCheck size={16} strokeWidth={1.8} /> SECURE MANAGEMENT ACCESS</span>
              <span className="step-indicator">{step === 'credentials' ? '01 / 02' : step === 'otp' ? '02 / 02' : '✓'}</span>
            </div>

            <AnimatePresence mode="wait">
              {step === 'credentials' && (
                <motion.div key="credentials" className="step-content credentials-step" {...entrance}>
                  <div className="access-heading">
                    <h2>Welcome back.</h2>
                  </div>

                  <form className="auth-form" onSubmit={handleCredentials} aria-busy={busy} noValidate>
                    <div className="field-group">
                      <label htmlFor="mobile">Mobile number</label>
                      <div className="input-wrap mobile-wrap">
                        <Smartphone size={19} strokeWidth={1.8} aria-hidden="true" />
                        <span className="country-code">+91</span>
                        <input
                          id="mobile"
                          name="mobile"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="username"
                          disabled={busy}
                          required
                          placeholder="10-digit mobile number"
                          maxLength={16}
                          value={mobile}
                          onChange={(event) => { setMobile(normalizeIndianMobile(event.target.value)); setError('') }}
                        />
                      </div>
                    </div>

                    <div className="field-group">
                      <label htmlFor="password">Password</label>
                      <div className="input-wrap">
                        <LockKeyhole size={19} strokeWidth={1.8} aria-hidden="true" />
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          maxLength={1024}
                          disabled={busy}
                          required
                          placeholder="Enter your password"
                          value={password}
                          onChange={(event) => { setPassword(event.target.value); setError('') }}
                        />
                        <button
                          type="button"
                          className="visibility-button"
                          disabled={busy}
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                      </div>
                    </div>

                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button className="primary-button" type="submit" disabled={busy}>
                      <>{busy && <span className="button-spinner" aria-hidden="true" />}<span>{busy ? 'Sending code…' : 'Send verification code'}</span></>
                      {!busy && <ArrowRight size={19} aria-hidden="true" />}
                    </button>
                  </form>

                </motion.div>
              )}

              {step === 'otp' && challenge && (
                <motion.div key="otp" className="step-content otp-step" {...entrance}>
                  <button className="back-button" type="button" onClick={returnToCredentials} disabled={busy} aria-label="Back to sign in"><ArrowLeft size={16} /> Back</button>
                  <div className="access-heading otp-heading">
                    <h2>Enter your code.</h2>
                    <p id="otp-instructions">Enter the 6-digit code for <strong>{challenge.maskedEmail}</strong>.</p>
                  </div>

                  <form className="auth-form" onSubmit={handleVerify} aria-busy={busy} noValidate>
                    <div className="field-group">
                      <label className="otp-visually-hidden" htmlFor="otp">Verification code</label>
                      <div className="otp-wrap">
                        <div className="otp-slots" aria-hidden="true">
                          {Array.from({ length: 6 }, (_, index) => (
                            <span key={index} className={`otp-slot ${code[index] ? 'otp-slot-filled' : 'otp-slot-empty'}${index === code.length && code.length < 6 ? ' otp-slot-active' : ''}`}>
                              {code[index] || ''}
                            </span>
                          ))}
                        </div>
                        <input
                          id="otp"
                          name="otp"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          autoFocus
                          disabled={busy || otpSeconds <= 0}
                          aria-describedby="otp-instructions"
                          maxLength={6}
                          value={code}
                          onChange={(event) => { setCode(event.target.value.replace(/\D/g, '').slice(0, 6)); setError('') }}
                        />
                      </div>
                    </div>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button className="primary-button" type="submit" disabled={busy || otpSeconds <= 0 || code.length !== 6}>
                      <>{busy && <span className="button-spinner" aria-hidden="true" />}<span>{busy ? 'Verifying…' : 'Verify & sign in'}</span></>
                      {!busy && <ArrowRight size={19} aria-hidden="true" />}
                    </button>
                  </form>

                  <p className="otp-expiry" role="status">{otpSeconds > 0 ? 'Code expires in ' + countdownLabel(otpSeconds) : 'This code has expired. Go back to sign in again.'}</p>
                  <div className="resend-row">
                    <button type="button" onClick={handleResend} disabled={busy || resendSeconds > 0 || otpSeconds <= 0}>
                      {resendSeconds > 0 ? 'Resend in ' + countdownLabel(resendSeconds) : 'Resend code'}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'success' && (
                <motion.div key="success" className="step-content success-content" {...entrance}>
                  <div className="success-icon"><Check size={32} strokeWidth={2} /></div>
                  <span className="heading-kicker">VERIFIED ACCESS</span>
                  <h2>Verification complete.</h2>
                  <p>Welcome to Vensar Connect.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <footer className="access-footer">
            <span>© {new Date().getFullYear()} Vensar Constructions Company Limited</span>
            <span className="footer-secure"><LockKeyhole size={12} /> Protected access</span>
          </footer>
        </section>
      </div>
      {isOptionC && (
        <footer className="login-photo-footer" aria-label="Project image carousel">
          <div className="login-photo-caption">
            <span className="login-photo-index">{String(activeBackdrop + 1).padStart(2, '0')} / {String(backdropSlides.length).padStart(2, '0')}</span>
            <span className="login-photo-name">{backdropSlides[activeBackdrop].label}</span>
          </div>
          <div className="login-photo-controls" role="group" aria-label="Choose project image">
            {backdropSlides.map((slide, index) => (
              <button
                key={slide.label}
                type="button"
                className={`login-photo-dot${activeBackdrop === index ? ' is-active' : ''}`}
                aria-label={`Show ${slide.label} photograph`}
                aria-current={activeBackdrop === index ? 'true' : undefined}
                onClick={() => setActiveBackdrop(index)}
              />
            ))}
          </div>
          <div className="login-photo-arrows">
            <button type="button" aria-label="Previous image" onClick={() => setActiveBackdrop((activeBackdrop - 1 + backdropSlides.length) % backdropSlides.length)}><ArrowLeft size={17} /></button>
            <button type="button" aria-label="Next image" onClick={() => setActiveBackdrop((activeBackdrop + 1) % backdropSlides.length)}><ArrowRight size={17} /></button>
          </div>
        </footer>
      )}
    </motion.main>
  )
}
