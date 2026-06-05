import { useCallback, useEffect, useState } from 'react'
import { getValidAuthToken } from '../utils/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function normalizeAutomation(automation) {
  const keyPrefix = automation.keyPrefix || automation.key_prefix || automation.name || automation.id

  return {
    id: automation.id || keyPrefix,
    name: keyPrefix,
    email: automation.email,
    keyPrefix,
    status: automation.status || 'Active',
    createdAt: automation.createdAt,
  }
}

export function useAutomations(auth) {
  const [automations, setAutomations] = useState([])
  const [isLoadingAutomations, setIsLoadingAutomations] = useState(false)
  const [automationsError, setAutomationsError] = useState('')
  const email = auth?.user?.email || auth?.email
  const token = auth?.token

  const loadAutomations = useCallback(async () => {
    if (!email || !token) {
      setAutomations([])
      return
    }

    setIsLoadingAutomations(true)
    setAutomationsError('')

    try {
      const res = await fetch(`${API_URL}/api/keyPrefix/get-keyPrefix`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email }),
      })
      const json = await res.json()

      if (!res.ok || json.success === false) {
        throw new Error(json.message || json.error || 'Failed to load automations.')
      }

      const nextAutomations = Array.isArray(json.data)
        ? json.data.map(normalizeAutomation).filter((automation) => automation.keyPrefix)
        : []

      setAutomations(nextAutomations)
    } catch (err) {
      setAutomations([])
      setAutomationsError(err.message || 'Failed to load automations.')
    } finally {
      setIsLoadingAutomations(false)
    }
  }, [email, token])

  useEffect(() => {
    const timeout = window.setTimeout(loadAutomations, 0)
    return () => window.clearTimeout(timeout)
  }, [loadAutomations])

  const createAutomation = useCallback(async (data) => {
    const token = getValidAuthToken()
    if (!token) {
      throw new Error('AUTH_401')
    }

    const res = await fetch(`${API_URL}/api/keyGen/gen-key`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        name: data.name.trim(),
        jenkins_username: data.jenkinsUserName.trim(),
        jenkins_token: data.jenkinsPassToken.trim(),
        jenkins_url: data.jenkinsUrl.trim(),
      }),
    })
    if (res.status === 401) {
      throw new Error('AUTH_401')
    }
    const json = await res.json()
    if (!json.success) throw new Error(json.message)

    const keyPrefix = json.data.keyPrefix || json.data.key_prefix
    if (!keyPrefix) {
      throw new Error('Backend did not return a key prefix.')
    }

    const automation = normalizeAutomation({
      id: keyPrefix,
      name: keyPrefix,
      email: json.data.email,
      keyPrefix,
      status: 'Active',
      createdAt: json.data.createdAt,
    })

    setAutomations((prev) => [automation, ...prev.filter((item) => item.id !== automation.id)])
    return { automation, apiKey: json.apiKey }
  }, [])

  const getAutomation = useCallback(
    (id) => automations.find((a) => a.id === id || a.keyPrefix === id),
    [automations]
  )

  return {
    automations,
    automationsError,
    createAutomation,
    getAutomation,
    isLoadingAutomations,
  }
}
