export type LoginChallenge = { challengeId: string; maskedEmail: string; resendAfterSeconds: number; expiresAt: string }
export type AuthenticatedUser = { id?: string; name: string | null; role: 'admin' | 'developer' | 'management' }

export class AuthApiError extends Error {
  readonly status: number
  readonly code: string | undefined
  readonly restartRequired: boolean
  readonly retryAfterSeconds: number
  constructor(message: string, status = 0, data: Record<string, unknown> = {}) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.code = typeof data.code === 'string' ? data.code : undefined
    this.restartRequired = data.restartRequired === true
    this.retryAfterSeconds = typeof data.retryAfterSeconds === 'number' ? Math.max(0, data.retryAfterSeconds) : 0
  }
}

export function normalizeIndianMobile(value: string): string {
  let digits = value.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits.slice(0, 10)
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}
function profile(value: unknown): AuthenticatedUser {
  const user = record(value)
  if (typeof user.name !== 'string' || !user.name.trim() || typeof user.role !== 'string' ||
      !['admin', 'developer', 'management', 'employee', 'manager'].includes(user.role)) {
    throw new AuthApiError('The sign-in service returned an invalid employee profile.', 502)
  }
  return { ...(typeof user.id === 'string' && { id: user.id }), name: user.name.trim().slice(0, 160),
    role: user.role === 'admin' || user.role === 'developer' ? user.role : 'management' }
}
function challenge(value: unknown): LoginChallenge {
  const data = record(value)
  if (typeof data.challengeId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.challengeId) ||
      typeof data.maskedEmail !== 'string' || !/^[^@\s]+@vensar\.com$/i.test(data.maskedEmail) ||
      typeof data.expiresAt !== 'string' || !Number.isFinite(Date.parse(data.expiresAt))) {
    throw new AuthApiError('The sign-in service returned an invalid verification challenge.', 502)
  }
  if (Date.parse(data.expiresAt) <= Date.now()) throw new AuthApiError('Your code has expired. Sign in again.', 401, { restartRequired: true })
  return { challengeId: data.challengeId, maskedEmail: data.maskedEmail, expiresAt: data.expiresAt,
    resendAfterSeconds: typeof data.resendAfterSeconds === 'number' && Number.isFinite(data.resendAfterSeconds) ? Math.max(0, Math.ceil(data.resendAfterSeconds)) : 30 }
}

export function createAuthClient(baseUrl = '/api', transport: typeof fetch = (...args) => fetch(...args)) {
  const base = baseUrl.trim().replace(/\/+$/, '') || '/api'
  async function request<T>(path: string, body?: object, timeoutMs = 15000): Promise<T> {
    let response: Response
    try {
      response = await transport(base + path, {
        method: body === undefined ? 'GET' : 'POST', credentials: 'include', cache: 'no-store',
        headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs),
      })
    } catch { throw new AuthApiError('Could not reach the sign-in service. Check your connection and try again.') }
    const data: unknown = await response.json().catch(() => null)
    const payload = record(data)
    if (!response.ok) {
      const retry = Number(response.headers.get('Retry-After'))
      throw new AuthApiError(typeof payload.message === 'string' ? payload.message : 'The request could not be completed. Please try again.', response.status,
        { ...payload, retryAfterSeconds: payload.retryAfterSeconds ?? (Number.isFinite(retry) ? retry : 0) })
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new AuthApiError('The sign-in service returned an invalid response.', 502)
    return data as T
  }
  async function currentUser(): Promise<AuthenticatedUser | null> {
    try {
      const data = await request<Record<string, unknown>>('/auth/me')
      if (data.authenticated !== true) throw new AuthApiError('The sign-in service returned an invalid session.', 502)
      return profile(data.user)
    } catch (error) {
      if (error instanceof AuthApiError && error.status === 401) return null
      throw error
    }
  }
  return {
    request, currentUser,
    async startLogin(mobile: string, password: string): Promise<LoginChallenge> { return challenge(await request('/auth/start', { mobile, password })) },
    async resendLoginCode(challengeId: string): Promise<LoginChallenge> { return challenge(await request('/auth/resend', { challengeId })) },
    async verifyLogin(challengeId: string, code: string): Promise<AuthenticatedUser> {
      const data = await request<Record<string, unknown>>('/auth/verify', { challengeId, code })
      if (data.authenticated !== true) throw new AuthApiError('The code could not be verified. Please try again.', 502)
      const user = await currentUser()
      if (!user) throw new AuthApiError('Your browser could not keep the sign-in session. Allow cookies for Vensar Connect and try again.', 401, { restartRequired: true })
      return user
    },
    async signOut(): Promise<void> {
      const data = await request<Record<string, unknown>>('/auth/logout', {})
      if (data.signedOut !== true) throw new AuthApiError('Sign out could not be confirmed. Please try again.', 502)
    },
    async heartbeat(): Promise<void> { await request('/auth/heartbeat', {}) },
  }
}
