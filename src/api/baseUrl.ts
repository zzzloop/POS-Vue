const API_PORT = '32679'

export function getApiBaseUrl() {
  const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim()
  if (configuredUrl) return configuredUrl

  if (typeof window === 'undefined') {
    return `http://localhost:${API_PORT}/api`
  }

  return `${window.location.protocol}//${window.location.hostname}:${API_PORT}/api`
}
