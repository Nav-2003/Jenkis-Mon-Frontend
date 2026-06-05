import { useCallback, useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const EMPTY_DASHBOARD = {
  metrics: {},
  builds: [],
  automationHealth: [],
}

export function useDashboard(auth) {
  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD)
  const [dashboardError, setDashboardError] = useState('')
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false)
  const email = auth?.user?.email || auth?.email
  const token = auth?.token

  const loadDashboard = useCallback(async () => {
    if (!email || !token) {
      setDashboard(EMPTY_DASHBOARD)
      return
    }

    setIsLoadingDashboard(true)
    setDashboardError('')

    try {
      const query = new URLSearchParams({ email })
      const res = await fetch(`${API_URL}/api/dashboard/dashboard?${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const json = await res.json()

      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Failed to load dashboard.')
      }

      setDashboard({
        metrics: json.metrics || {},
        builds: Array.isArray(json.builds) ? json.builds : [],
        automationHealth: Array.isArray(json.automationHealth) ? json.automationHealth : [],
      })
    } catch (err) {
      setDashboard(EMPTY_DASHBOARD)
      setDashboardError(err.message || 'Failed to load dashboard.')
    } finally {
      setIsLoadingDashboard(false)
    }
  }, [email, token])

  useEffect(() => {
    const timeout = window.setTimeout(loadDashboard, 0)
    return () => window.clearTimeout(timeout)
  }, [loadDashboard])

  return {
    dashboard,
    dashboardError,
    isLoadingDashboard,
  }
}
