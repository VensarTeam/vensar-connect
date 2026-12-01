import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { AuthApiError, createAuthClient, normalizeIndianMobile } from '../src/auth-client.ts'

const challenge = { challengeId: randomUUID(), maskedEmail: 'm***@vensar.com', resendAfterSeconds: 30, expiresAt: new Date(Date.now() + 300000).toISOString() }
const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

test('login always calls the backend with credentials and receives a real challenge', async () => {
  const calls: { url: string; init?: RequestInit }[] = []
  const client = createAuthClient('/api', async (url, init) => { calls.push({ url: String(url), init }); return json(challenge) })
  assert.deepEqual(await client.startLogin('+919876543210', 'password'), challenge)
  assert.equal(calls[0].url, '/api/auth/start')
  assert.equal(calls[0].init?.credentials, 'include')
  assert.deepEqual(JSON.parse(String(calls[0].init?.body)), { mobile: '+919876543210', password: 'password' })
})

test('missing, fake and expired challenges cannot open the OTP flow', async () => {
  for (const payload of [{}, { ...challenge, challengeId: 'local-preview-only' }, { ...challenge, maskedEmail: 'someone@example.com' }, { ...challenge, expiresAt: new Date(0).toISOString() }]) {
    const client = createAuthClient('/api', async () => json(payload))
    await assert.rejects(() => client.startLogin('+919876543210', 'anything'), AuthApiError)
  }
})

test('OTP verification confirms the HttpOnly cookie before allowing dashboard access', async () => {
  const calls: string[] = []
  const client = createAuthClient('/api', async url => {
    calls.push(String(url))
    return String(url).endsWith('/auth/verify') ? json({ authenticated: true }) : json({ authenticated: true, user: { name: 'Manager', role: 'management' } })
  })
  assert.deepEqual(await client.verifyLogin(challenge.challengeId, '654321'), { name: 'Manager', role: 'management' })
  assert.deepEqual(calls, ['/api/auth/verify', '/api/auth/me'])
  const blockedCookie = createAuthClient('/api', async url => String(url).endsWith('/auth/verify') ? json({ authenticated: true }) : json({ message: 'Sign in required' }, 401))
  await assert.rejects(() => blockedCookie.verifyLogin(challenge.challengeId, '654321'), error => error instanceof AuthApiError && error.restartRequired && /cookies/.test(error.message))
})

test('session rejection differs from an API outage or malformed response', async () => {
  assert.equal(await createAuthClient('/api', async () => json({}, 401)).currentUser(), null)
  await assert.rejects(() => createAuthClient('/api', async () => { throw new Error('offline') }).currentUser(), error => error instanceof AuthApiError && error.status === 0)
  await assert.rejects(() => createAuthClient('/api', async () => json({}, 503)).currentUser(), error => error instanceof AuthApiError && error.status === 503)
  await assert.rejects(() => createAuthClient('/api', async () => new Response('<html>wrong proxy</html>')).currentUser(), error => error instanceof AuthApiError && error.status === 502)
})

test('resend retry metadata and terminal OTP errors remain available to the UI', async () => {
  const client = createAuthClient('/api', async () => json({ message: 'Wait before requesting another code.', code: 'RESEND_TOO_SOON', retryAfterSeconds: 27 }, 429))
  await assert.rejects(() => client.resendLoginCode(challenge.challengeId), error => error instanceof AuthApiError && error.retryAfterSeconds === 27 && error.status === 429)
  const exhausted = createAuthClient('/api', async () => json({ message: 'Sign in again.', restartRequired: true }, 401))
  await assert.rejects(() => exhausted.verifyLogin(challenge.challengeId, '123456'), error => error instanceof AuthApiError && error.restartRequired)
})

test('logout must be confirmed by the server; mobile paste accepts country prefixes', async () => {
  await createAuthClient('/api', async () => json({ signedOut: true })).signOut()
  await assert.rejects(() => createAuthClient('/api', async () => json({})).signOut(), AuthApiError)
  for (const input of ['9876543210', '+91 98765 43210', '919876543210', '09876543210']) assert.equal(normalizeIndianMobile(input), '9876543210')
})
