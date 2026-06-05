import { useMemo, useState } from 'react'
import BackButton from '../components/BackButton'

const emptyForm = {
  email: '',
  password: '',
}

export default function SignInPage({ onBack, onSignIn, onGoToSignUp, serverError }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const canSubmit = useMemo(() => {
    return form.email.trim() && form.password
  }, [form.email, form.password])

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canSubmit) {
      setError('Please enter your email and password.')
      return
    }
    setLoading(true)
    try {
      await onSignIn?.({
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
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Welcome to Jenkins Monitor
        </p>
        <h1 className="page-title">Sign in</h1>
        <p className="page-subtitle">
          Track pipelines, monitor jobs, and keep your Jenkins automations healthy.
        </p>
      </div>

      <div className="mx-auto w-full max-w-md">
        <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8">
          <div className="flex flex-col gap-5">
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
                  autoComplete="current-password"
                  placeholder="Your password"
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
          </div>

          {(error || serverError) && (
            <p className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
              <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {error || serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-8 w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="mt-4 text-center text-sm text-white/50">
            New here?{' '}
            <button
              type="button"
              onClick={onGoToSignUp}
              className="font-semibold text-accent hover:underline"
            >
              Create an account
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

