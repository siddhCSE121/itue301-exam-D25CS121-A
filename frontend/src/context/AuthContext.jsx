import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'swiftparcel-auth'

function readSavedAuth() {
  try {
    const savedAuth = localStorage.getItem(STORAGE_KEY)
    return savedAuth
      ? JSON.parse(savedAuth)
      : { customer: null, token: null, role: null }
  } catch {
    return { customer: null, token: null, role: null }
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readSavedAuth)

  function login({ customer, token, role }) {
    const nextAuth = {
      customer,
      token,
      role: role ?? customer?.role ?? 'customer',
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth))
    setAuth(nextAuth)
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setAuth({ customer: null, token: null, role: null })
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
