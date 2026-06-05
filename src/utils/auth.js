export const AUTH_STORAGE_KEY = 'gen-auth'

function decodeJwtPayload(token) {
  try {
    const [, payload] = token.split('.')
    if (!payload) return null

    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/')
    const paddedPayload = normalizedPayload.padEnd(
      normalizedPayload.length + ((4 - (normalizedPayload.length % 4)) % 4),
      '='
    )

    return JSON.parse(atob(paddedPayload))
  } catch {
    return null
  }
}

export function getTokenExpiration(token) {
  const payload = decodeJwtPayload(token)
  return typeof payload?.exp === 'number' ? payload.exp * 1000 : null
}

export function isTokenExpired(token) {
  const expiresAt = getTokenExpiration(token)
  return expiresAt ? Date.now() >= expiresAt : false
}

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null

    if (!parsed?.token) return null
    if (isTokenExpired(parsed.token)) {
      clearStoredAuth()
      return null
    }

    return parsed
  } catch {
    clearStoredAuth()
    return null
  }
}

export function getValidAuthToken() {
  return getStoredAuth()?.token || null
}

export function saveStoredAuth(auth) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
}

export function clearStoredAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}
