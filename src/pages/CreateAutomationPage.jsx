import { useState } from 'react'
import BackButton from '../components/BackButton'

const fields = [
  { key: 'name', label: 'Automation name', placeholder: 'e.g. production-deploy', type: 'text' },
  { key: 'jenkinsUserName', label: 'Jenkins username', placeholder: 'jenkins_user_name', type: 'text' },
  { key: 'jenkinsPassToken', label: 'API token / password', placeholder: 'jenkins_pass_token', type: 'password' },
  { key: 'jenkinsUrl', label: 'Jenkins URL', placeholder: 'https://jenkins.example.com', type: 'url' },
]

const emptyForm = {
  name: '',
  jenkinsUserName: '',
  jenkinsPassToken: '',
  jenkinsUrl: '',
}

export default function CreateAutomationPage({ onBack, onCreate, serverError }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if ( !form.name || !form.jenkinsUserName || !form.jenkinsPassToken || !form.jenkinsUrl) {
      setError('All fields are required.')
      return
    }
    setLoading(true)
    await onCreate(form)
    setLoading(false)
  }

  return (
    <div className="page-container">
      <BackButton onClick={onBack} />

      <div className="mb-8">
        <h1 className="page-title">New automation</h1>
        <p className="page-subtitle">Enter your Jenkins credentials to start monitoring.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8">
        <div className="flex flex-col gap-5">
          {fields.map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <label htmlFor={key} className="label-field">
                {label}
              </label>
              <input
                id={key}
                type={type}
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="input-field"
              />
            </div>
          ))}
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

        <button type="submit" disabled={loading} className="btn-primary mt-8 w-full disabled:opacity-50 disabled:cursor-not-allowed">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          {loading ? 'Creating…' : 'Create Monitoring'}
        </button>
      </form>
    </div>
  )
}
