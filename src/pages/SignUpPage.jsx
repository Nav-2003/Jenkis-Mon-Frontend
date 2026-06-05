import { useMemo, useState } from 'react'
import BackButton from '../components/BackButton'

const emptyForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function SignUpPage({ onBack, onSignUp, onGoToSignIn, serverError }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const passwordMismatch = useMemo(() => {
    return form.password && form.confirmPassword && form.password !== form.confirmPassword
  }, [form.password, form.confirmPassword])

  const canSubmit = useMemo(() => {
    return form.name.trim() && form.email.trim() && form.password && form.confirmPassword && !passwordMismatch
  }, [form.name, form.email, form.password, form.confirmPassword, passwordMismatch])

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      setError('Please enter your name and email.')
      return
    }
    if (!form.password || !form.confirmPassword) {
      setError('Please enter and confirm your password.')
      return
    }
    if (passwordMismatch) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await onSignUp?.({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <BackButton onClick={onBack} />

      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Welcome to Jenkins Monitor
        </p>
        <h1 className="page-title">Create account</h1>
        <p className="page-subtitle">
          Create your workspace to save monitors, generate keys, and manage Jenkins integrations.
        </p>
      </div>

      <div className="mx-auto w-full max-w-md">
        <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8">
          <div className="flex flex-col gap-5">
            <div>
              <label htmlFor="name" className="label-field">
                Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="email" className="label-field">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="password" className="label-field">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  className="input-field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-2 my-auto rounded-lg px-2 text-xs font-semibold text-white/50 hover:text-white/80"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label-field">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                className={`input-field ${passwordMismatch ? 'ring-1 ring-red-500/60' : ''}`}
              />
              {passwordMismatch && (
                <p className="mt-2 text-sm text-red-400">Passwords do not match.</p>
              )}
            </div>
          </div>

          {(error || serverError) && (
            <p className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
              <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {error || serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !canSubmit}
            className="btn-primary mt-8 w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <p className="mt-4 text-center text-sm text-white/50">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onGoToSignIn}
              className="font-semibold text-cyan-400 hover:underline"
            >
              Sign in
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

