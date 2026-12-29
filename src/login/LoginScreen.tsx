import { normalizeIndianMobile } from '../auth-client'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Network, Route, ShieldCheck, Smartphone, TrainFront, Factory, Waves, Zap } from 'lucide-react'
import vensarLogo from '../assets/vensar-logo.png'
import trackLogoDark from '../assets/track-logo-dark.webp'
import trackLogoLight from '../assets/track-logo-light.webp'
import vensarOffice from '../assets/vensar-office.webp'
import { ConnectionSymbol } from '../ConnectionSymbol'
import { Tagline } from '../Tagline'
import type { LoginScreenProps } from './types'
import '../App.css'
import './LoginScreen.css'

function countdownLabel(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return String(minutes).padStart(2, '0') + ':' + String(remainder).padStart(2, '0')
}

export function LoginScreen({
  step, mobile, setMobile, password, setPassword, showPassword, setShowPassword,
  code, setCode, challenge, resendSeconds, otpSeconds, busy, error, setError,
  backdropSlides, activeBackdrop, setActiveBackdrop, reduceMotion,
  onCredentials: handleCredentials, onVerify: handleVerify,
  onResend: handleResend, onBack: returnToCredentials,
}: LoginScreenProps) {
  const entrance = {
    initial: { opacity: 0, y: reduceMotion ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduceMotion ? 0 : -12 },
    transition: { duration: reduceMotion ? 0 : 0.35 },
  }
  const previewSlide = backdropSlides[activeBackdrop % backdropSlides.length]

  return (
    <motion.main
      key="sign-in"
      className="login-page login-page--default"
      exit={reduceMotion ? undefined : { opacity: 0, y: -18, scale: .985, filter: 'blur(4px)' }}
      transition={{ duration: reduceMotion ? 0 : .55, ease: [.22, 1, .36, 1] }}
    >
      <div className="login-default-technical-backdrop" aria-hidden="true" />
      <header className="login-standalone-logo">
        <span className="login-default-header-rail login-default-header-rail--left" aria-hidden="true"><span /></span>
        <span className="login-logo-frame">
          <img src={vensarLogo} alt="Vensar" />
          <span className="login-header-connect"><ConnectionSymbol /><img className="track-wordmark" src={trackLogoLight} alt="Track" /></span>
        </span>
        <span className="login-default-header-rail login-default-header-rail--right" aria-hidden="true"><span /></span>
      </header>
      <div className="login-default-layout">
      <div className="login-shell">
        <section className="brand-panel" aria-label="Vensar Track">
          <div className="login-backdrop" aria-hidden="true">
            <div className="login-backdrop-slide" style={{ backgroundImage: `url(${vensarOffice})` }} />
            <span className="login-backdrop-wash" />
          </div>
          <div className="brand-content">
            <div className="login-default-brand-top">
              <span className="login-default-connect-wordmark">
                <ConnectionSymbol />
                <img className="track-wordmark" src={trackLogoDark} alt="Track" />
              </span>
            </div>

            <motion.div
              className="brand-message"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.12 }}
            >
              <p className="brand-eyebrow"><span /> ONE SPACE FOR MANAGEMENT</p>
              <Tagline />
              <p className="brand-description">A clear path to the people, projects and decisions moving Vensar forward.</p>
            </motion.div>

            <div className="project-chain" aria-label="Vensar project areas connecting through Vensar Track">
              <span className="chain-track" aria-hidden="true"><span className="chain-signal" /></span>
              <div className="chain-item"><span className="chain-node"><Route size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Roads &<br />Highways</span></div>
              <div className="chain-item"><span className="chain-node"><TrainFront size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Rail &<br />Metro</span></div>
              <div className="chain-item"><span className="chain-node"><Factory size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Industrial<br />Buildings</span></div>
              <div className="chain-item"><span className="chain-node"><Waves size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Irrigation<br />& Water</span></div>
              <div className="chain-item"><span className="chain-node"><Zap size={16} strokeWidth={1.7} aria-hidden="true" /></span><span>Mining &<br />Power</span></div>
              <div className="chain-item chain-item-hub"><span className="chain-node"><Network size={17} strokeWidth={1.8} aria-hidden="true" /></span><span>Vensar<br />Track</span></div>
            </div>
          </div>
        </section>

        <section className={`access-panel${step === 'otp' ? ' access-panel-otp' : ''}`} aria-label="Employee sign in">
          <div className="access-content">
            <div className="access-topline">
              <span className="access-badge"><ShieldCheck size={16} strokeWidth={1.8} /> SECURE MANAGEMENT ACCESS</span>
            </div>

            <AnimatePresence mode="wait">
              {step === 'credentials' && (
                <motion.div key="credentials" className="step-content credentials-step" {...entrance}>
                  <div className="access-heading">
                    <h2>Welcome back.</h2>
                    <p>Sign in to continue to your Vensar workspace.</p>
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
                  <motion.div
                    className="success-icon"
                    initial={reduceMotion ? false : { opacity: 0, scale: .65 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 19 }}
                  ><Check size={32} strokeWidth={2} /></motion.div>
                  <span className="heading-kicker">VERIFIED ACCESS</span>
                  <h2>Verification complete.</h2>
                  <p>Opening your workspace…</p>
                  <span className="login-default-success-track" aria-hidden="true">
                    <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduceMotion ? 0 : .75, ease: 'easeInOut' }} />
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <footer className="access-footer">
            <span>© {new Date().getFullYear()} Vensar Constructions Company Limited</span>
            <span className="footer-secure"><LockKeyhole size={12} /> Secure &amp; encrypted</span>
          </footer>
        </section>
      </div>
      <aside className="login-default-preview" aria-label="Vensar project photo preview">
        <div className="login-default-preview-main">
          <AnimatePresence initial={false}>
            <motion.img
              key={previewSlide.image}
              src={previewSlide.image}
              alt={previewSlide.label}
              initial={reduceMotion ? false : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.75, ease: 'easeInOut' }}
            />
          </AnimatePresence>
          <div className="login-default-preview-topline" aria-hidden="true">
            <span className="login-default-preview-mark" />
            <span>PROJECTS IN MOTION</span>
          </div>
          <div className="login-default-preview-caption" aria-live="polite">
            <span>VENSAR AT WORK</span>
            <strong>{previewSlide.label}</strong>
            <small>{String(activeBackdrop + 1).padStart(2, '0')} / {String(backdropSlides.length).padStart(2, '0')}</small>
          </div>
          <div className="login-default-preview-actions">
            <button type="button" aria-label="Previous photo" onClick={() => setActiveBackdrop((index) => (index - 1 + backdropSlides.length) % backdropSlides.length)}><ArrowLeft size={17} /></button>
            <button type="button" aria-label="Next photo" onClick={() => setActiveBackdrop((index) => (index + 1) % backdropSlides.length)}><ArrowRight size={17} /></button>
          </div>
        </div>
      </aside>
      </div>
    </motion.main>
  )
}
