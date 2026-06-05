import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import { useAutomations } from './hooks/useAutomations'
import { useDashboard } from './hooks/useDashboard'
import { useRegisterSocket } from './hooks/useRegisterSocket'
import AutomationListPage from './pages/AutomationListPage'
import AutomationStatusPage from './pages/AutomationStatusPage'
import CreateAutomationPage from './pages/CreateAutomationPage'
import LiveLogsPage from './pages/LiveLogsPage'
import MonitoringDashboardPage from './pages/MonitoringDashboardPage'
import ProfilePage from './pages/ProfilePage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import SettingsPage from './pages/SettingsPage'
import {
  clearStoredAuth,
  getStoredAuth,
  getTokenExpiration,
  saveStoredAuth,
} from './utils/auth'

function ProtectedRoute({ isAuthed, children }) {
  const location = useLocation()

  if (!isAuthed) {
    return <Navigate to="/sign-in" replace state={{ from: location }} />
  }

  return children
}

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const [auth, setAuth] = useState(() => getStoredAuth())
  const {
    automations,
    automationsError,
    createAutomation,
    getAutomation,
    isLoadingAutomations,
  } = useAutomations(auth)
  const {
    dashboard,
    dashboardError,
    isLoadingDashboard,
  } = useDashboard(auth)
  const [selectedId, setSelectedId] = useState(null)
  const [logsReturnPath, setLogsReturnPath] = useState('/automations')
  const [generatedKeys, setGeneratedKeys] = useState({})
  const [createError, setCreateError] = useState('')
  const [authError, setAuthError] = useState('')

  const isAuthed = Boolean(auth?.token)
  const selectedAutomation = selectedId ? getAutomation(selectedId) : null

  useRegisterSocket(auth)

  const handleLogout = useCallback(() => {
    setAuth(null)
    setAuthError('')
    setCreateError('')
    setSelectedId(null)
    setGeneratedKeys({})
    clearStoredAuth()
    navigate('/sign-in', { replace: true })
  }, [navigate])

  useEffect(() => {
    if (!auth?.token) return undefined

    const expiresAt = getTokenExpiration(auth.token)
    if (!expiresAt) return undefined

    const timeout = window.setTimeout(handleLogout, Math.max(expiresAt - Date.now(), 0))
    return () => window.clearTimeout(timeout)
  }, [auth?.token, handleLogout])

  useEffect(() => {
    const syncAuth = () => {
      const nextAuth = getStoredAuth()
      setAuth(nextAuth)
      if (!nextAuth) {
        navigate('/sign-in', { replace: true })
      }
    }

    window.addEventListener('storage', syncAuth)
    return () => window.removeEventListener('storage', syncAuth)
  }, [navigate])

  const activeNav = useMemo(() => {
    if (location.pathname === '/profile') return 'profile'
    if (location.pathname === '/automations') return 'automations'
    if (location.pathname === '/settings') return 'settings'
    if (location.pathname === '/dashboard') return 'dashboard'
    return 'dashboard'
  }, [location.pathname])

  const handleNav = (navId) => {
    if (!isAuthed) return
    if (navId === 'profile') {
      navigate('/profile')
      return
    }
    if (navId === 'dashboard') {
      navigate('/dashboard')
      return
    }
    if (navId === 'automations') {
      navigate('/automations')
      return
    }
    if (navId === 'settings') {
      navigate('/settings')
      return
    }
    navigate('/dashboard')
  }

  const goHome = () => {
    setSelectedId(null)
    navigate('/')
  }

  const handleCreate = async (formData) => {
    setCreateError('')
    try {
      const { automation, apiKey } = await createAutomation(formData)
      setSelectedId(automation.id)
      setGeneratedKeys((prev) => ({ ...prev, [automation.id]: apiKey }))
      navigate('/automation-status')
    } catch (err) {
      if (err.message === 'AUTH_401') {
        handleLogout()
        return
      }
      setCreateError(err.message || 'Failed to create automation.')
    }
  }

  const openLogs = (id, returnPath) => {
    setSelectedId(id)
    setLogsReturnPath(returnPath)
    navigate('/logs')
  }

  const handleSignIn = async ({ email, password }) => {
    setAuthError('')
    const res = await fetch('http://localhost:3000/api/signIn/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const json = await res.json()
    if (!json.success) {
      throw new Error(json.message || 'Sign in failed.')
    }

    const nextAuth = {
      token: json.token,
      user: json.user,
      email: json.user?.email || email,
    }

    saveStoredAuth(nextAuth)
    setAuth(nextAuth)
    navigate(location.state?.from?.pathname || '/', { replace: true })
  }

  const handleSignUp = async ({ name, email, password }) => {
    setAuthError('')
    const res = await fetch('http://localhost:3000/api/signUp/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const json = await res.json()
    if (!json.success) {
      throw new Error(json.message || 'Sign up failed.')
    }
    navigate('/sign-in')
  }

  return (
    <Layout activeNav={activeNav} onNavigate={handleNav} showSidebar={isAuthed}>
      <Routes>
        <Route
          path="/sign-in"
          element={
            isAuthed ? (
              <Navigate to="/" replace />
            ) : (
              <SignInPage
                onBack={() => navigate('/sign-in')}
                onSignIn={async (payload) => {
                  try {
                    await handleSignIn(payload)
                  } catch (err) {
                    setAuthError(err.message || 'Sign in failed.')
                    throw err
                  }
                }}
                onGoToSignUp={() => navigate('/sign-up')}
                serverError={authError}
              />
            )
          }
        />
        <Route
          path="/sign-up"
          element={
            isAuthed ? (
              <Navigate to="/" replace />
            ) : (
              <SignUpPage
                onBack={() => navigate('/sign-in')}
                onSignUp={async (payload) => {
                  try {
                    await handleSignUp(payload)
                  } catch (err) {
                    setAuthError(err.message || 'Sign up failed.')
                    throw err
                  }
                }}
                onGoToSignIn={() => navigate('/sign-in')}
                serverError={authError}
              />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              <Navigate to="/dashboard" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              <CreateAutomationPage onBack={goHome} onCreate={handleCreate} serverError={createError} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/automation-status"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              {selectedAutomation ? (
                <AutomationStatusPage
                  automation={selectedAutomation}
                  apiKey={selectedId ? generatedKeys[selectedId] : ''}
                  onViewLogs={(id) => openLogs(id, '/automation-status')}
                  onCancel={goHome}
                />
              ) : (
                <Navigate to="/" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/automations"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              <AutomationListPage
                automations={automations}
                automationHealth={dashboard.automationHealth}
                error={automationsError}
                isLoading={isLoadingAutomations}
                onSelect={(id) => openLogs(id, '/automations')}
                onBack={goHome}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/logs"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              {selectedAutomation ? (
                <LiveLogsPage
                  automation={selectedAutomation}
                  onClose={() => navigate(logsReturnPath)}
                />
              ) : (
                <Navigate to="/automations" replace />
              )}
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              <MonitoringDashboardPage
                dashboard={dashboard}
                error={dashboardError}
                isLoading={isLoadingDashboard}
                onCreate={() => navigate('/create')}
                onOpenLogs={(id) => openLogs(id, '/dashboard')}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute isAuthed={isAuthed}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={isAuthed ? '/' : '/sign-in'} replace />} />
      </Routes>

      {isAuthed && (
        <button
          type="button"
          onClick={handleLogout}
          className="fixed bottom-6 right-6 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white/70 backdrop-blur-xl hover:bg-white/[0.09] hover:text-white"
        >
          Logout
        </button>
      )}
    </Layout>
  )
}
