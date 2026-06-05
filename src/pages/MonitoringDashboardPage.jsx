function Icon({ name, className = 'h-5 w-5' }) {
  const paths = {
    monitors: 'M4 6h16M4 12h16M4 18h16',
    active: 'M5 13l4 4L19 7',
    failed: 'M12 9v3m0 4h.01M10.29 3.86l-7.82 13.5A2 2 0 004.2 20h15.6a2 2 0 001.73-3l-7.82-13.5a2 2 0 00-3.42 0z',
    health: 'M3 12h4l3 8 4-16 3 8h4',
    builds: 'M12 4v16m8-8H4',
    success: 'M9 12l2 2 4-4m5.62-4.02A11.96 11.96 0 0112 2.94a11.96 11.96 0 01-8.62 3.04A12.02 12.02 0 003 9c0 5.59 3.82 10.29 9 11.62 5.18-1.33 9-6.03 9-11.62 0-1.04-.13-2.05-.38-3.02z',
  }

  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d={paths[name]} />
    </svg>
  )
}

function Panel({ title, subtitle, children, className = '' }) {
  return (
    <section className={`glass-card overflow-hidden ${className}`}>
      <div className="border-b border-white/[0.06] px-5 py-4">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-white/35">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

function MetricCard({ label, value, description, tone, icon }) {
  const colors = {
    cyan: 'bg-cyan-400/10 text-cyan-300 ring-cyan-400/20',
    emerald: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/20',
    orange: 'bg-orange-400/10 text-orange-300 ring-orange-400/20',
    red: 'bg-red-400/10 text-red-300 ring-red-400/20',
    violet: 'bg-violet-400/10 text-violet-300 ring-violet-400/20',
  }

  return (
    <div className="glass-card-interactive p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">{label}</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-white">{value}</p>
        </div>
        <span className={`rounded-xl p-2 ring-1 ${colors[tone]}`}>
          <Icon name={icon} />
        </span>
      </div>
      <p className="mt-4 text-[11px] text-white/35">{description}</p>
    </div>
  )
}

function StatusBadge({ status }) {
  const styles = {
    FAILURE: 'bg-red-400/10 text-red-300 ring-red-400/20',
    SUCCESS: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/20',
    UNSTABLE: 'bg-amber-400/10 text-amber-300 ring-amber-400/20',
  }
  const normalizedStatus = status?.toUpperCase() || 'UNKNOWN'

  return (
    <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ${styles[normalizedStatus] || 'bg-white/10 text-white/60 ring-white/15'}`}>
      {normalizedStatus}
    </span>
  )
}

function SeverityBadge({ severity }) {
  const styles = {
    CRITICAL: 'text-red-300',
    HIGH: 'text-orange-300',
    LOW: 'text-emerald-300',
    MEDIUM: 'text-amber-300',
  }

  return <span className={`text-[10px] font-semibold ${styles[severity] || 'text-white/50'}`}>{severity}</span>
}

function DonutChart({ metrics }) {
  const totalBuilds = metrics.totalBuilds || 0
  const successRate = totalBuilds ? Math.round(((metrics.successBuilds || 0) / totalBuilds) * 100) : 0
  const failureRate = totalBuilds ? Math.round(((metrics.failedBuilds || 0) / totalBuilds) * 100) : 0
  const unstableRate = Math.max(100 - successRate - failureRate, 0)

  return (
    <div className="flex items-center justify-center gap-8 px-5 py-6">
      <div
        className="relative h-36 w-36 rounded-full"
        style={{ background: `conic-gradient(#34d399 0 ${successRate}%, #f87171 ${successRate}% ${successRate + failureRate}%, #fbbf24 ${successRate + failureRate}% 100%)` }}
      >
        <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-[#131920]">
          <span className="text-2xl font-semibold text-white">{successRate}%</span>
          <span className="text-[10px] uppercase text-white/35">Success</span>
        </div>
      </div>
      <div className="space-y-3 text-xs">
        {[
          ['Success', successRate, 'bg-emerald-400'],
          ['Failure', failureRate, 'bg-red-400'],
          ['Unstable', unstableRate, 'bg-amber-300'],
        ].map(([label, value, color]) => (
          <div key={label} className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${color}`} />
            <span className="text-white/45">{label}</span>
            <span className="ml-auto font-semibold text-white">{value}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MonitoringDashboardPage({
  dashboard,
  error,
  isLoading,
  onCreate,
  onOpenLogs,
}) {
  const { metrics = {}, builds = [], automationHealth = [] } = dashboard
  const metricCards = [
    ['Total monitors', metrics.totalMonitors || 0, 'Configured key prefixes', 'orange', 'monitors'],
    ['Active monitors', metrics.activeMonitors || 0, 'Latest build is healthy', 'emerald', 'active'],
    ['Failed monitors', metrics.failedMonitors || 0, 'Requires attention', 'red', 'failed'],
    ['Health score', `${metrics.healthScore || 0}%`, 'Active monitor percentage', 'cyan', 'health'],
    ['Total builds', metrics.totalBuilds || 0, 'All analyzed builds', 'violet', 'builds'],
    ['Success builds', metrics.successBuilds || 0, 'Successful executions', 'emerald', 'success'],
    ['Failed builds', metrics.failedBuilds || 0, 'Failed executions', 'red', 'failed'],
    ['Unstable builds', metrics.unstableBuilds || 0, 'Needs investigation', 'orange', 'failed'],
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">Jenkins CI overview</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Monitoring Dashboard</h1>
          <p className="mt-1 text-sm text-white/45">Monitor Jenkins pipelines, builds, and AI-powered analysis.</p>
        </div>
        <button type="button" onClick={onCreate} className="btn-primary">
          <Icon name="builds" className="h-4 w-4" />
          New Automation
        </button>
      </header>

      {error && <p className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
      {isLoading && <p className="mb-5 text-sm text-white/45">Loading dashboard...</p>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-8">
        {metricCards.map(([label, value, description, tone, icon]) => (
          <MetricCard key={label} label={label} value={value} description={description} tone={tone} icon={icon} />
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(280px,.7fr)_minmax(0,1.6fr)]">
        <Panel title="Build Success vs Failure" subtitle="Distribution across analyzed builds">
          <DonutChart metrics={metrics} />
        </Panel>
        <Panel title="Automation Health" subtitle="Monitor-level pipeline reliability">
          <div className="grid gap-3 p-4 md:grid-cols-2">
            {automationHealth.map((monitor) => (
              <button key={monitor.id} type="button" onClick={() => onOpenLogs(monitor.id)} className="rounded-xl border border-white/[0.07] bg-black/15 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:bg-white/[0.025]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white/80">{monitor.keyPrefix}</p>
                    <p className="mt-1 text-[11px] text-white/35">{monitor.total} total builds / {monitor.rate}% success rate</p>
                  </div>
                  <StatusBadge status={monitor.status} />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${monitor.health}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-emerald-300">{monitor.health}%</span>
                </div>
              </button>
            ))}
            {!isLoading && automationHealth.length === 0 && <p className="p-2 text-sm text-white/40">No monitor health data yet.</p>}
          </div>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,.7fr)]">
        <Panel title="Recent Builds" subtitle="Latest Jenkins pipeline executions">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] uppercase tracking-wider text-white/30">
                <tr>{['Build', 'Job name', 'Status', 'Duration', 'Trigger time', 'AI severity'].map((label) => <th key={label} className="px-5 py-3 font-medium">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {builds.map((build) => (
                  <tr key={`${build.job}-${build.number}`} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5 font-mono text-cyan-300">#{build.number}</td>
                    <td className="px-5 py-3.5 font-medium text-white/75">{build.job}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={build.status} /></td>
                    <td className="px-5 py-3.5 text-white/45">{build.duration}</td>
                    <td className="px-5 py-3.5 text-white/45">{build.time}</td>
                    <td className="px-5 py-3.5"><SeverityBadge severity={build.severity} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!isLoading && builds.length === 0 && <p className="px-5 py-6 text-sm text-white/40">No analyzed builds yet.</p>}
          </div>
        </Panel>

        <Panel title="Recent Activity" subtitle="Latest pipeline events">
          <div className="space-y-0 p-5">
            {builds.slice(0, 5).map((build, index) => (
              <div key={`${build.job}-${build.number}`} className="relative flex gap-3 pb-5 last:pb-0">
                {index < builds.slice(0, 5).length - 1 && <span className="absolute left-[5px] top-3 h-full w-px bg-white/[0.08]" />}
                <span className={`relative mt-1.5 h-3 w-3 shrink-0 rounded-full ${build.status === 'SUCCESS' ? 'bg-emerald-400' : build.status === 'FAILURE' ? 'bg-red-400' : 'bg-amber-300'}`} />
                <div>
                  <p className="text-xs text-white/70"><span className="mr-2 text-white/35">{build.time}</span>Build #{build.number}</p>
                  <p className="mt-1 text-[11px] text-white/35">{build.job} <span className="ml-1">{build.status}</span></p>
                </div>
              </div>
            ))}
            {!isLoading && builds.length === 0 && <p className="text-sm text-white/40">No recent activity yet.</p>}
          </div>
        </Panel>
      </div>
    </div>
  )
}
