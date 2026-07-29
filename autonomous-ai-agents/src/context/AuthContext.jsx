import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const register = async (fullName, email, password) => {
    const data = await api.post('/api/v1/auth/register', { fullName, email, password })
    return data
  }

  const login = async (email, password) => {
    const data = await api.post('/api/v1/auth/login', { email, password })
    localStorage.setItem('token', data.access_token)
    const profile = { email, fullName: data.fullName || email.split('@')[0] }
    localStorage.setItem('user', JSON.stringify(profile))
    setUser(profile)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
