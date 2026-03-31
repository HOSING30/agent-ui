const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim()

export function resolveApiUrl(path: string) {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path
}
