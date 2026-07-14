import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('cv_token'))

  useEffect(() => {
    if (token) {
      try {
        const storedUser = localStorage.getItem('cv_user')
        if (storedUser) {
          setUser(JSON.parse(storedUser))
        }
      } catch (e) {
        console.error('Failed to parse stored user context', e)
      }
    }
  }, [token])

  useEffect(() => {
    const handleExpired = () => {
      logout()
    }
    window.addEventListener('auth_session_expired', handleExpired)
    return () => window.removeEventListener('auth_session_expired', handleExpired)
  }, [])

  const login = (userData, accessToken, refreshToken) => {
    setUser(userData)
    setToken(accessToken)
    localStorage.setItem('cv_token', accessToken)
    if (refreshToken) {
      localStorage.setItem('cv_refresh_token', refreshToken)
    }
    localStorage.setItem('cv_user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('cv_token')
    localStorage.removeItem('cv_refresh_token')
    localStorage.removeItem('cv_user')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
