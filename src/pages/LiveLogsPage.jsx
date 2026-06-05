import { useCallback, useEffect, useState } from 'react'
import { useBuildAnalysisSocket } from '../hooks/useBuildAnalysisSocket'
import { getStoredAuth, getValidAuthToken } from '../utils/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const EXISTING_PIPELINE = `import groovy.json.JsonOutput
pipeline {
    agent any

    environment {
        EC2_IP = "54.89.167.115"
        EC2_USER = "ubuntu"
        API_URL = "https://think-laundry-dock-considered.trycloudflare.com/api/keyAuth/key-auth"
        API_KEY = credentials('backend-api-key')
    }

    stages {
        stage('Deploy Frontend Ec2 Machine') {
            steps {
                sh '''
                ssh -o StrictHostKeyChecking=no \${EC2_USER}@\${EC2_IP} "
                    expor PATH=/home/ubuntu/.nvm/versions/node/v24.15.0/bin:\\$PATH
                    node -v
                    pm -v

                    mkdir -p Frontend
                    cd Frontend
                    rm -rf Local_Services_Fronted
                    git clone https://github.com/Nav-2003/Local_Services_Fronted.git
                    cd Local_Services_Fronted

                    npm install
                    npm run build

                    sudo rm -rf /var/www/html/*
                    sudo cp -r dist/* /var/www/html/
                    sudo systemctl restart nginx
                "
                '''
            }
        }
    }
}`

const BUILD_SECTIONS = [
  { id: 'overview', label: 'Build overview' },
  { id: 'stages', label: 'Pipeline stage' },
  { id: 'rootCause', label: 'Root cause' },
  { id: 'solution', label: 'Possible solution' },
  { id: 'improvedPipeline', label: 'Improved pipeline' },
  { id: 'buildLog', label: 'Build log' },
  { id: 'existingPipeline', label: 'Existing pipeline' },
]

function BuildStatus({ status }) {
  const styles = {
    Live: 'bg-cyan-500/10 text-cyan-300 ring-cyan-400/20',
    Failed: 'bg-red-500/10 text-red-300 ring-red-400/20',
    FAILURE: 'bg-red-500/10 text-red-300 ring-red-400/20',
    Success: 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/20',
    SUCCESS: 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/20',
  }

  return (
    <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ring-1 ${styles[status] || 'bg-white/10 text-white/60 ring-white/15'}`}>
      {status}
    </span>
  )
}

function normalizeBuild(build) {
  return {
    id: build._id || `${build.job}-${build.build}`,
    label: `Build #${build.build || '?'} / ${build.job || 'Unknown job'}`,
    status: build.buildOverview?.status || 'Unknown',
    time: build.createdAt ? new Date(build.createdAt).toLocaleString() : '',
    overview: build.buildOverview || {},
    pipelineStages: (build.pipelineStages || []).map((stage) => ({
      name: stage.stageName,
      status: stage.status,
      detail: stage.briefInfo,
    })),
    rootCause: (build.rootCause || []).map((item) => ({
      stageName: item.stageName,
      causes: [item.cause],
    })),
    possibleSolution: build.possibleSolution || [],
    improvedPipeline: build.improvedPipeline || '',
    raw: build,
  }
}

export default function LiveLogsPage({ automation, onClose }) {
  const [liveDots, setLiveDots] = useState('')
  const [selectedBuildId, setSelectedBuildId] = useState(null)
  const [activeSection, setActiveSection] = useState('buildLog')
  const [buildLogs, setBuildLogs] = useState([])
  const [buildLogError, setBuildLogError] = useState('')
  const [isBuildLogLoading, setIsBuildLogLoading] = useState(false)

  const selectedBuild = buildLogs.find((build) => build.id === selectedBuildId) || buildLogs[0]
  const activeSectionLabel = BUILD_SECTIONS.find((section) => section.id === activeSection)?.label
  const logName = automation.keyPrefix || automation.name || automation.id

  const handleBuildAnalysisCreated = useCallback((payload) => {
    const buildAnalysis = payload?.buildAnalysis || payload?.data || payload
    if (!buildAnalysis || buildAnalysis.keyPrefix !== logName) return

    const nextBuild = normalizeBuild(buildAnalysis)
    setBuildLogs((currentBuilds) => [
      nextBuild,
      ...currentBuilds.filter((build) => build.id !== nextBuild.id),
    ])
    setSelectedBuildId(nextBuild.id)
    setActiveSection('buildLog')
  }, [logName])

  useBuildAnalysisSocket(logName, handleBuildAnalysisCreated)

  const loadBuildLog = useCallback(async () => {
    const auth = getStoredAuth()
    const email = automation.email || auth?.user?.email || auth?.email
    const token = getValidAuthToken()
    if (!logName || !email) {
      setBuildLogs([])
      setBuildLogError('Log name or email is missing.')
      return
    }

    setIsBuildLogLoading(true)
    setBuildLogError('')

    try {
      const res = await fetch(`${API_URL}/api/buildSol/build-log-access`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          log_name: logName,
          email,
        }),
      })
      const json = await res.json()

      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Failed to load the selected build log.')
      }

      const responseData = json.data?.buildLog || json.data?.log || json.data || json.buildLog || json.log || []
      const nextBuildLogs = (Array.isArray(responseData) ? responseData : [responseData]).map(normalizeBuild)

      setBuildLogs(nextBuildLogs)
      setSelectedBuildId((currentId) => (
        nextBuildLogs.some((build) => build.id === currentId) ? currentId : nextBuildLogs[0]?.id
      ))
    } catch (err) {
      setBuildLogs([])
      setBuildLogError(err.message || 'Failed to load the selected build log.')
    } finally {
      setIsBuildLogLoading(false)
    }
  }, [automation.email, logName])

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveDots((prev) => (prev.length >= 6 ? '' : prev + '.'))
    }, 400)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(loadBuildLog, 0)
    return () => window.clearTimeout(timeout)
  }, [loadBuildLog])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-1">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-white/40">
            CI/CD monitoring log
          </p>
          <h1 className="page-title mt-1">{automation.keyPrefix || automation.name}</h1>
        </div>
        <button type="button" onClick={onClose} className="btn-secondary">
          Close
        </button>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="glass-card overflow-hidden">
          <div className="border-b border-white/[0.06] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/40">Builds</p>
          </div>
          <nav className="flex max-h-[68vh] flex-col gap-1 overflow-auto p-2">
            {buildLogs.map((build) => {
              const isActive = build.id === selectedBuild?.id
              return (
                <button
                  key={build.id}
                  type="button"
                  onClick={() => {
                    setSelectedBuildId(build.id)
                    setActiveSection('buildLog')
                  }}
                  className={`rounded-xl p-3 text-left transition-all ${
                    isActive
                      ? 'bg-accent-muted text-white ring-1 ring-accent/25'
                      : 'text-white/60 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">{build.label}</span>
                    <BuildStatus status={build.status} />
                  </span>
                  <span className="mt-2 block text-xs text-white/35">{build.time}</span>
                </button>
              )
            })}
            {!isBuildLogLoading && !buildLogError && buildLogs.length === 0 && (
              <p className="px-3 py-4 text-xs text-white/40">No build logs found.</p>
            )}
          </nav>
        </aside>

        <section className="log-terminal min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-black/40 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 font-mono text-xs text-white/30">
                {selectedBuild ? `${selectedBuild.label} / pipeline.log` : 'pipeline.log'}
              </span>
            </div>
            {selectedBuild && <BuildStatus status={selectedBuild.status} />}
          </div>

          <div className="max-h-[68vh] overflow-auto p-6 md:p-8">
            {selectedBuild && <div className="mb-6 flex flex-wrap gap-2">
              {BUILD_SECTIONS.map((section) => {
                const isActive = activeSection === section.id
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                      isActive
                        ? 'border-accent/50 bg-accent-muted text-accent'
                        : 'border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {section.label}
                  </button>
                )
              })}
            </div>}

            <div className="rounded-xl border border-white/10 bg-black/20 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/40">{activeSectionLabel}</p>

              {selectedBuild && activeSection === 'overview' && (
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35">Status</p>
                    <p className="mt-1 text-emerald-300">{selectedBuild.status}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35">Summary</p>
                    <p className="mt-1 text-white/70">{selectedBuild.overview.summary}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/35">Overall issue</p>
                    <p className="mt-1 text-white/70">{selectedBuild.overview.overallIssue}</p>
                  </div>
                </div>
              )}

              {selectedBuild && activeSection === 'stages' && (
                <div className="mt-4 space-y-3">
                  {selectedBuild.pipelineStages.map((stage) => (
                    <div key={stage.name} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-white">{stage.name}</p>
                        <span className="rounded-full bg-white/[0.06] px-2 py-1 text-[10px] uppercase text-white/55">
                          {stage.status}
                        </span>
                      </div>
                      <p className="mt-2 text-white/55">{stage.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {selectedBuild && activeSection === 'rootCause' && (
                <div className="mt-4 space-y-4">
                  {selectedBuild.rootCause.map((item, index) => (
                    <div key={`${item.stageName}-${index}`} className="rounded-lg border border-red-400/20 bg-red-500/5 p-4">
                      <p className="font-semibold text-red-200">{item.stageName}</p>
                      <ul className="mt-3 space-y-2 text-white/70">
                        {item.causes.map((cause) => (
                          <li key={cause} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-300/70" />
                            <span className="whitespace-pre-line">{cause}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {selectedBuild && activeSection === 'solution' && (
                <div className="mt-4 space-y-4">
                  {selectedBuild.possibleSolution.map((item) => (
                    <div key={item.stageName} className="rounded-lg border border-amber-400/20 bg-amber-500/5 p-4">
                      <p className="font-semibold text-amber-200">{item.stageName}</p>
                      <ul className="mt-3 space-y-2 text-white/70">
                        {item.solutions.map((solution) => (
                          <li key={solution} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300/70" />
                            <span>{solution}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {selectedBuild && activeSection === 'improvedPipeline' && (
                <pre className="mt-4 max-h-96 overflow-auto rounded-xl border border-white/10 bg-black/50 p-4 text-xs leading-relaxed text-emerald-200/80">
                  {selectedBuild.improvedPipeline}
                </pre>
              )}

              {selectedBuild && activeSection === 'existingPipeline' && (
                <pre className="mt-4 max-h-96 overflow-auto rounded-xl border border-white/10 bg-black/50 p-4 text-xs leading-relaxed text-cyan-200/80">
                  {EXISTING_PIPELINE}
                </pre>
              )}

              {activeSection === 'buildLog' && (
                <div className="mt-4">
                  {isBuildLogLoading && (
                    <p className="live-indicator font-mono text-sm">Loading build log{liveDots}</p>
                  )}

                  {!isBuildLogLoading && buildLogError && (
                    <p className="log-line-fail">{buildLogError}</p>
                  )}

                  {!isBuildLogLoading && !buildLogError && selectedBuild && (
                    <pre className="max-h-[52vh] overflow-auto rounded-xl border border-white/10 bg-black/50 p-4 text-xs leading-relaxed text-emerald-200/80">
                      {JSON.stringify(selectedBuild.raw, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

