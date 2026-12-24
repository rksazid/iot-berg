import { createContext, useContext, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { adminRequest, SIGNED_OUT_EVENT } from '../lib/adminApi'
import { workOrderStore } from '../lib/workOrderStore'
import { employeeStore } from '../lib/employeeStore'

const AuthContext = createContext(null)

// Client and employee records must not stay in the browser without a session.
function clearRecords() {
  workOrderStore.clearLocal()
  employeeStore.clearLocal()
}

/** Wraps the admin routes and holds the user the server says is signed in. */
export function AuthProvider() {
  const [currentUser, setCurrentUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // Left over from the old sign in, which kept the session in the browser.
    localStorage.removeItem('iotberg_auth_session')

    const handleSignedOut = () => {
      clearRecords()
      setCurrentUser(null)
    }
    window.addEventListener(SIGNED_OUT_EVENT, handleSignedOut)
    adminRequest('/api/session')
      .then(({ user }) => (user ? setCurrentUser(user) : handleSignedOut()))
      .catch(() => setCurrentUser(null))
      .finally(() => setChecking(false))
    return () => window.removeEventListener(SIGNED_OUT_EVENT, handleSignedOut)
  }, [])

  const login = async (identifier, password) => {
    const { user } = await adminRequest('/api/session', { method: 'POST', body: { identifier, password } })
    setCurrentUser(user)
    return user
  }

  const logout = async () => {
    try {
      await adminRequest('/api/session', { method: 'DELETE' })
    } catch (err) {
      alert(`You are still signed in: ${err.message}`)
      return
    }
    clearRecords()
    setCurrentUser(null)
  }

  const hasRole = (allowedRoles = []) =>
    Boolean(currentUser) && (currentUser.role === 'admin' || allowedRoles.includes(currentUser.role))

  if (checking) return null

  return (
    <AuthContext.Provider value={{ currentUser, isAuthenticated: Boolean(currentUser), login, logout, hasRole }}>
      <Outlet />
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
