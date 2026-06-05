import { useCallback, useEffect, useState } from 'react'
import StatusBadge from '../components/StatusBadge'
import { getStoredAuth } from '../utils/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function normalizeMonitor(monitor) {
  const keyPrefix = monitor.keyPrefix || monitor.key_prefix

  return {
    id: monitor.id || monitor._id || keyPrefix,
    keyPrefix,
    jenkinsUrl: monitor.jenkinsUrl || monitor.jenkins_url || '',
    jenkinsUserName: monitor.jenkinsUserName || monitor.jenkinsUsername || monitor.jenkins_username || '',
    jenkinsPassToken: '',
    apiKey: monitor.apiKey || monitor.api_key || monitor.keyHash || '',
    status: monitor.status || (monitor.isActive === false ? 'Failed' : 'Active'),
    createdAt: monitor.updatedAt || monitor.createdAt || '',
  }
}

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">{label}</span>
      <input
        {...props}
        className="w-full rounded-xl border border-white/[0.08] bg-black/25 px-4 py-3 text-sm text-white/80 outline-none transition-all placeholder:text-white/20 focus:border-cyan-300/40 focus:bg-black/35 focus:ring-2 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:text-white/40"
      />
    </label>
  )
}

export default function SettingsPage() {
  const [monitors, setMonitors] = useState([])
  const [selectedMonitor, setSelectedMonitor] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [modalMessage, setModalMessage] = useState(null)
  const [isCopied, setIsCopied] = useState(false)

  const auth = getStoredAuth()
  const email = auth?.user?.email || auth?.email
  const token = auth?.token

  const loadMonitors = useCallback(async () => {
    if (!email || !token) {
      setMonitors([])
      setPageError('Your session is missing an email or authentication token.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setPageError('')

    try {
      const query = new URLSearchParams({ email })
      const res = await fetch(`${API_URL}/api/settings/ud-keyPrefix?${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const json = await res.json()

      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Failed to load Jenkins monitors.')
      }

      const data = Array.isArray(json.data) ? json.data : []
      setMonitors(data.map(normalizeMonitor).filter((monitor) => monitor.keyPrefix))
    } catch (err) {
      setMonitors([])
      setPageError(err.message || 'Failed to load Jenkins monitors.')
    } finally {
      setIsLoading(false)
    }
  }, [email, token])

  useEffect(() => {
    const timeout = window.setTimeout(loadMonitors, 0)
    return () => window.clearTimeout(timeout)
  }, [loadMonitors])

  const handleOpenModal = (monitor) => {
    setSelectedMonitor({ ...monitor, jenkinsPassToken: '' })
    setModalMessage(null)
    setIsCopied(false)
  }

  const handleCloseModal = () => {
    if (isSaving) return
    setSelectedMonitor(null)
    setModalMessage(null)
    setIsCopied(false)
  }

  const handleChange = (field, value) => {
    setSelectedMonitor((monitor) => ({ ...monitor, [field]: value }))
    setModalMessage(null)
  }

  const handleTestAndSave = async () => {
    if (!selectedMonitor) return

    setIsSaving(true)
    setModalMessage({ type: 'pending', text: 'Testing Jenkins connection...' })

    try {
      const res = await fetch(`${API_URL}/api/settings/update-keyPrefix/${encodeURIComponent(selectedMonitor.keyPrefix)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jenkinsUrl: selectedMonitor.jenkinsUrl,
          jenkinsUserName: selectedMonitor.jenkinsUserName,
          jenkinsPassToken: selectedMonitor.jenkinsPassToken,
        }),
      })
      const json = await res.json()

      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Jenkins connection test failed.')
      }

      const nextMonitor = {
        ...selectedMonitor,
        jenkinsPassToken: '',
        status: json.data?.status || 'Active',
      }
      setSelectedMonitor(nextMonitor)
      setMonitors((currentMonitors) => currentMonitors.map((monitor) => (
        monitor.id === nextMonitor.id ? nextMonitor : monitor
      )))
      setModalMessage({ type: 'success', text: json.message || 'Connection verified and settings saved.' })
    } catch (err) {
      setModalMessage({ type: 'error', text: err.message || 'Jenkins connection test failed.' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedMonitor || !window.confirm(`Delete monitor ${selectedMonitor.keyPrefix}?`)) return

    setIsSaving(true)
    setModalMessage({ type: 'pending', text: 'Deleting monitor...' })

    try {
      const res = await fetch(`${API_URL}/api/settings/delete-keyPrefix/${encodeURIComponent(selectedMonitor.keyPrefix)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const json = await res.json()

      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Failed to delete monitor.')
      }

      setMonitors((currentMonitors) => currentMonitors.filter((monitor) => monitor.id !== selectedMonitor.id))
      setSelectedMonitor(null)
    } catch (err) {
      setModalMessage({ type: 'error', text: err.message || 'Failed to delete monitor.' })
    } finally {
      setIsSaving(false)
    }
  }

  const maskApiKey = (apiKey) => {
    if (!apiKey) return 'Not available'
    return apiKey;
  }

  const copyApiKey = async (apiKey) => {
    if (!apiKey) return

    try {
      await navigator.clipboard.writeText(apiKey)
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), 1800)
    } catch {
      setModalMessage({ type: 'error', text: 'Unable to copy the API key.' })
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'
    return new Date(date).toLocaleDateString()
  }

  return (
    <div className="page-container-wide">
      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">Workspace</p>
        <h1 className="page-title text-3xl">Settings</h1>
        <p className="page-subtitle">Manage Jenkins monitors, credentials, API keys, and connections.</p>
      </header>

      {pageError && <p className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{pageError}</p>}
      {isLoading && <div className="glass-card px-8 py-14 text-center text-white/45">Loading Jenkins monitors...</div>}

      {!isLoading && monitors.length === 0 && !pageError && (
        <div className="glass-card px-8 py-14 text-center">
          <p className="text-white/65">No monitor settings found.</p>
          <p className="mt-2 text-sm text-white/35">Create an automation to configure its Jenkins connection.</p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {monitors.map((monitor) => (
          <article key={monitor.id} className="group relative flex min-h-[190px] flex-col overflow-hidden rounded-3xl border border-orange-300/[0.12] bg-slate-950/55 p-6 shadow-[0_16px_45px_rgba(0,0,0,0.28)] backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1.5 hover:border-orange-300/30 hover:shadow-[0_24px_65px_rgba(0,0,0,0.4),0_0_30px_rgba(249,115,22,0.12)]">
            <span className="pointer-events-none absolute -left-16 -top-20 h-36 w-36 rounded-full bg-orange-400/10 blur-3xl" />
            <span className="pointer-events-none absolute -bottom-20 -right-14 h-36 w-36 rounded-full bg-cyan-400/[0.08] blur-3xl" />
            <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-orange-300/45 to-transparent" />

            <div className="relative flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/65">Jenkins Monitor</p>
                  <h2 className="mt-2 truncate text-lg font-semibold tracking-tight text-white" title={monitor.keyPrefix}>{monitor.keyPrefix}</h2>
                </div>
                <StatusBadge status={monitor.status} />
              </div>

              <dl className="mt-5 space-y-2 text-xs">
                <div className="flex gap-2"><dt className="shrink-0 text-white/30">Jenkins URL</dt><dd className="truncate text-white/55">{monitor.jenkinsUrl || 'Not configured'}</dd></div>
                <div className="flex gap-2"><dt className="shrink-0 text-white/30">Username</dt><dd className="truncate text-white/55">{monitor.jenkinsUserName || 'Not configured'}</dd></div>
                <div className="flex gap-2"><dt className="shrink-0 text-white/30">Updated</dt><dd className="truncate text-white/55">{formatDate(monitor.createdAt)}</dd></div>
              </dl>

              <button type="button" onClick={() => handleOpenModal(monitor)} className="mt-auto flex items-center justify-between border-t border-white/[0.07] pt-4 text-sm font-semibold text-orange-200 transition-colors hover:text-orange-100">
                <span>Manage</span>
                <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedMonitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="relative max-h-[92vh] w-full max-w-[600px] overflow-auto rounded-[28px] border border-orange-300/[0.16] bg-slate-950/90 p-6 shadow-[0_26px_90px_rgba(0,0,0,0.65),0_0_42px_rgba(249,115,22,0.12)] backdrop-blur-2xl md:p-8">
            <span className="pointer-events-none absolute -left-20 -top-24 h-52 w-52 rounded-full bg-orange-400/10 blur-3xl" />
            <span className="pointer-events-none absolute -bottom-24 -right-20 h-52 w-52 rounded-full bg-cyan-400/[0.08] blur-3xl" />

            <div className="relative">
              <button type="button" onClick={handleCloseModal} disabled={isSaving} className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-white/50 transition-all hover:bg-white/[0.08] hover:text-white disabled:opacity-40" aria-label="Close modal">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300/65">Jenkins Configuration</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Manage Monitor</h2>
              <p className="mt-2 truncate pr-12 text-sm text-white/45">{selectedMonitor.keyPrefix}</p>

              <div className="mt-7 space-y-4">
                <Field label="Jenkins URL" type="url" value={selectedMonitor.jenkinsUrl} onChange={(event) => handleChange('jenkinsUrl', event.target.value)} placeholder="http://jenkins.example.com:8080" />
                <Field label="Jenkins Username" type="text" value={selectedMonitor.jenkinsUserName} onChange={(event) => handleChange('jenkinsUserName', event.target.value)} placeholder="admin" />
                <Field label="Jenkins API Token / Password" type="password" value={selectedMonitor.jenkinsPassToken} onChange={(event) => handleChange('jenkinsPassToken', event.target.value)} placeholder="Enter a new token to update" />

                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Monitor API Key</p>
                  <div className="flex items-center gap-2">
                    <input value={maskApiKey(selectedMonitor.apiKey)} readOnly disabled className="min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-black/25 px-4 py-3 font-mono text-xs text-white/45 outline-none" />
                    <button type="button" onClick={() => copyApiKey(selectedMonitor.apiKey)} disabled={!selectedMonitor.apiKey || isSaving} className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.06] px-4 py-3 text-xs font-semibold text-cyan-200 transition-all hover:border-cyan-300/35 hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-40">
                      {isCopied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              {modalMessage && (
                <p className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
                  modalMessage.type === 'success'
                    ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'
                    : modalMessage.type === 'error'
                      ? 'border-red-400/20 bg-red-500/10 text-red-300'
                      : 'border-cyan-400/20 bg-cyan-500/10 text-cyan-200'
                }`}>
                  {modalMessage.text}
                </p>
              )}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={handleTestAndSave} disabled={isSaving} className="flex flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_22px_rgba(249,115,22,0.16)] transition-all hover:brightness-110 hover:shadow-[0_0_28px_rgba(34,211,238,0.2)] disabled:cursor-wait disabled:opacity-60">
                  {isSaving ? 'Testing...' : 'Test & Save'}
                </button>
                <button type="button" onClick={handleCloseModal} disabled={isSaving} className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white/60 transition-all hover:bg-white/[0.08] hover:text-white disabled:opacity-40">Cancel</button>
              </div>

              <div className="mt-6 border-t border-red-400/10 pt-5">
                <button type="button" onClick={handleDelete} disabled={isSaving} className="w-full rounded-xl border border-red-400/20 bg-red-500/[0.06] px-4 py-3 text-sm font-semibold text-red-300 transition-all hover:border-red-400/40 hover:bg-red-500/10 disabled:cursor-wait disabled:opacity-50">
                  Delete Monitor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
