import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in via session/token
    const checkAuth = async () => {
      try {
        // This will call the existing PHP backend to check session
        const res = await axios.get('/backend/api/auth.php?action=me', { withCredentials: true })
        if (res.data.success) {
          setUser(res.data.user)
        }
      } catch (err) {
        // Only log if not a 401/404 which is expected for logged out users
        if (err.response?.status !== 401 && err.response?.status !== 404) {
          console.error('Auth check failed:', err)
        }
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  const login = async (email, password) => {
    try {
      const res = await axios.post('/backend/api/auth.php?action=login', { email, password }, { withCredentials: true })
      if (res.data.success) {
        setUser(res.data.user)
        return { success: true, user: res.data.user }
      }
      return { success: false, error: res.data.error || res.data.message || 'Invalid credentials' }
    } catch (err) {
      return { success: false, error: err.response?.data?.error || err.response?.data?.message || 'Network error' }
    }
  }

  const register = async (userData) => {
    try {
      // Map role for backend if needed
      const payload = {
        ...userData,
        role: userData.role === 'landlord' ? 'landlord' : 'tenant'
      }
      const res = await axios.post('/backend/api/auth.php?action=register', payload, { withCredentials: true })
      if (res.data.success) {
        setUser(res.data.user)
        return { success: true, user: res.data.user }
      }
      return { success: false, error: res.data.error || res.data.message || 'Registration failed' }
    } catch (err) {
      return { success: false, error: err.response?.data?.error || err.response?.data?.message || 'Network error' }
    }
  }

  const logout = async () => {
    try {
      await axios.post('/backend/api/auth.php?action=logout', {}, { withCredentials: true })
      setUser(null)
    } catch (err) {
      console.error('Logout failed:', err)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
