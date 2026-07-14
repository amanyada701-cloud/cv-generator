const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'

function authHeaders() {
  const token = localStorage.getItem('cv_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function normalizePath(path) {
  return path.replace(/\/\/+/g, '/')
}

async function request(path, options = {}) {
  const normalizedPath = normalizePath(path)
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...authHeaders(),
    ...(options.headers || {}),
  }
  let response = await fetch(`${API_BASE}${normalizedPath}`, {
    ...options,
    headers,
  })

  // Silent automatic token refresh on 401 Unauthorized
  if (response.status === 401 && !path.includes('/auth/refresh') && !path.includes('/auth/login')) {
    const refreshToken = localStorage.getItem('cv_refresh_token')
    if (refreshToken) {
      try {
        const refreshResponse = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${refreshToken}`
          }
        })
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json()
          localStorage.setItem('cv_token', refreshData.access_token)
          
          // Retry the request with the fresh token
          const retriedHeaders = {
            ...headers,
            'Authorization': `Bearer ${refreshData.access_token}`
          }
          response = await fetch(`${API_BASE}${normalizedPath}`, {
            ...options,
            headers: retriedHeaders
          })
        } else {
          // Session expired: clean local storage and redirect
          localStorage.removeItem('cv_token')
          localStorage.removeItem('cv_refresh_token')
          localStorage.removeItem('cv_user')
          window.location.dispatchEvent(new Event('auth_session_expired'))
        }
      } catch (err) {
        console.error('Automatic session token refresh failed', err)
      }
    }
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'API request failed')
  }
  return data
}

async function downloadRequest(path, options = {}) {
  const normalizedPath = normalizePath(path)
  const headers = {
    ...authHeaders(),
    ...(options.headers || {}),
  }
  const response = await fetch(`${API_BASE}${normalizedPath}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    let message = 'Download failed'
    try {
      const data = await response.json()
      message = data.error || message
    } catch {
      const text = await response.text().catch(() => '')
      if (text) message = text
    }
    throw new Error(message)
  }

  const contentDisposition = response.headers.get('content-disposition') || ''
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || 'Download failed')
  }

  const fileNameMatch = /filename\*=UTF-8''(.+)|filename="?([^";]+)"?/i.exec(contentDisposition)
  const filename = fileNameMatch ? decodeURIComponent(fileNameMatch[1] || fileNameMatch[2]) : null
  const blob = await response.blob()
  return { blob, filename }
}

export default {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
  download: (path) => downloadRequest(path, { method: 'GET' }),
  downloadPost: (path, body) => downloadRequest(path, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
}
