import { useState } from 'react'
import StatusBadge from '../components/StatusBadge'

const JENKINS_PIPELINE_DEMO = `import groovy.json.JsonOutput

pipeline {
    agent any

    environment {
        API_URL = "YOUR_BACKEND_API_URL"
        API_KEY = "YOUR_API_KEY"
    }

    stages {
        // Add your stages here
    }

    post {
        always {
            script {
                def buildUrl = env.BUILD_URL
                def consoleLogUrl = "\${env.BUILD_URL}consoleText"
                def buildApiUrl = "\${env.BUILD_URL}api/json"

                def status = currentBuild.result ?: currentBuild.currentResult

                def payload = [
                    job_name        : env.JOB_NAME,
                    build_number    : env.BUILD_NUMBER,
                    build_url       : buildUrl,
                    console_log_url : consoleLogUrl,
                    build_api_url   : buildApiUrl,
                    status          : status,
                    message         : "Build logs from Jenkins pipeline"
                ]

                def jsonBody = JsonOutput.toJson(payload)

                try {
                    sh """
                    curl -s -X PUT "\${API_URL}" \\
                    -H "Content-Type: application/json" \\
                    -H "Authorization: Bearer \${API_KEY}" \\
                    --data-binary '\${jsonBody}'
                    """
                } catch (err) {
                    echo "Failed to send logs to backend: \${err}"
                }
            }
        }
    }
}`

export default function AutomationStatusPage({ automation, apiKey, onViewLogs, onCancel }) {
  const [copied, setCopied] = useState(false)
  const [pipelineCopied, setPipelineCopied] = useState(false)

  const handleCopy = async () => {
    try {
      if (!apiKey) return
      await navigator.clipboard.writeText(apiKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const handlePipelineCopy = async () => {
    try {
      await navigator.clipboard.writeText(JENKINS_PIPELINE_DEMO)
      setPipelineCopied(true)
      setTimeout(() => setPipelineCopied(false), 2000)
    } catch {
      setPipelineCopied(false)
    }
  }

  return (
    <div className="page-container">
      <div className="glass-card overflow-hidden">
        <div className="border-b border-white/[0.06] bg-gradient-to-r from-accent/10 to-transparent px-6 py-5 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-white/40">
                Automation
              </p>
              <h1 className="mt-1 text-xl font-semibold text-white">{automation.keyPrefix}</h1>
            </div>
            <StatusBadge status={automation.status} />
          </div>
        </div>

        <div className="p-6 md:p-8">
          <p className="label-field">API key</p>
          <p className="mb-3 text-xs text-white/40">
            Use this key when connecting your backend integration.
          </p>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 p-3 md:p-4">
            <input
              value={apiKey || ''}
              readOnly
              placeholder="Key will appear here after generation"
              className="w-full flex-1 bg-transparent font-mono text-sm text-cyan-300/90 placeholder:text-white/25 outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              disabled={!apiKey}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                copied
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : apiKey
                    ? 'bg-white/5 text-white/80 hover:bg-white/10'
                    : 'bg-white/5 text-white/40 cursor-not-allowed'
              }`}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label-field">Jenkins pipeline demo</p>
                <p className="text-xs text-white/40">
                  Add this to your Jenkins pipeline and replace the API URL and API key placeholders.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePipelineCopy}
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  pipelineCopied
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-white/5 text-white/80 hover:bg-white/10'
                }`}
              >
                {pipelineCopied ? 'Copied!' : 'Copy pipeline'}
              </button>
            </div>
            <pre className="max-h-96 overflow-auto rounded-xl border border-white/10 bg-black/50 p-4 text-xs leading-relaxed text-cyan-200/80">
              {JENKINS_PIPELINE_DEMO}
            </pre>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onViewLogs(automation.id)}
              className="btn-primary w-full"
            >
              View Log
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            <button type="button" onClick={onCancel} className="btn-secondary w-full justify-center">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
