import { createAuthClient } from './auth-client'
export { AuthApiError, normalizeIndianMobile } from './auth-client'
export type { LoginChallenge, AuthenticatedUser } from './auth-client'

const client = createAuthClient(import.meta.env.VITE_AUTH_API_URL || '/api')
export const { startLogin, verifyLogin, resendLoginCode, signOut, currentUser, heartbeat } = client
export const SESSION_EXPIRED_EVENT = 'connect:session-expired'

export async function apiRequest<T>(path: string, body?: object, timeoutMs = 15000): Promise<T> {
  try { return await client.request<T>(path, body, timeoutMs) }
  catch (error) {
    if (error && typeof error === 'object' && 'status' in error && error.status === 401) window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    throw error
  }
}

export type AvailableProject = {
  launch_status?: 'ready' | 'sso_not_configured' | 'url_not_configured'
  project_key: string; project_name: string; project_url: string | null
  category: string | null; description: string | null
  logo_url: string | null; background_image_url: string | null
}

export async function availableProjects(): Promise<AvailableProject[]> {
  const result = await apiRequest<{ projects?: unknown }>('/projects')
  if (!Array.isArray(result.projects)) throw new Error('The project service returned an invalid workspace list.')
  return result.projects.filter((item): item is AvailableProject =>
    !!item && typeof item === 'object' && typeof item.project_key === 'string' && typeof item.project_name === 'string' && (typeof item.project_url === 'string' || item.project_url === null))
}
