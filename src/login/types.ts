import type { Dispatch, FormEvent, SetStateAction } from 'react'
import type { LoginChallenge } from '../auth'
import type { BackdropSlide } from './backdropSlides'

export type LoginStep = 'credentials' | 'otp' | 'success'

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
  backdropSlides: readonly BackdropSlide[]
  activeBackdrop: number
  setActiveBackdrop: Dispatch<SetStateAction<number>>
  reduceMotion: boolean
  onCredentials: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onVerify: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onResend: () => Promise<void>
  onBack: () => void
}
