import { getStoredAuth, getTokenExpiration } from '../utils/auth'

function DetailRow({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">{label}</p>
      <p className="mt-2 truncate text-sm font-medium text-white/75" title={value}>{value}</p>
    </div>
  )
}

function StatCard({ label, value, tone }) {
  const tones = {
    cyan: 'border-cyan-300/15 bg-cyan-300/[0.045] text-cyan-200',
    emerald: 'border-emerald-300/15 bg-emerald-300/[0.045] text-emerald-200',
    orange: 'border-orange-300/15 bg-orange-300/[0.045] text-orange-200',
  }

  return (
    <div className={`rounded-2xl border p-4 ${tones[tone]}`}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-70">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-white">{value}</p>
    </div>
  )
}

export default function ProfilePage() {
  const auth = getStoredAuth()
  const user = auth?.user || {}
  const email = user.email || auth?.email || 'Not available'
  const name = user.name || user.username || email.split('@')[0] || 'GEN User'
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'G'
  const expiresAt = auth?.token ? getTokenExpiration(auth.token) : null
  const sessionExpiry = expiresAt ? new Date(expiresAt).toLocaleString() : 'Not available'

  return (
    <div className="page-container-wide">
      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">Account</p>
        <h1 className="page-title text-3xl">Profile</h1>
        <p className="page-subtitle">Your GEN Monitor identity, access status, and workspace details.</p>
      </header>

      <section className="relative overflow-hidden rounded-[28px] border border-orange-300/[0.12] bg-slate-950/55 p-6 shadow-[0_24px_75px_rgba(0,0,0,0.38)] backdrop-blur-2xl md:p-8">
        <span className="pointer-events-none absolute -left-24 -top-28 h-64 w-64 rounded-full bg-orange-400/10 blur-3xl" />
        <span className="pointer-events-none absolute -bottom-28 -right-20 h-64 w-64 rounded-full bg-cyan-400/[0.08] blur-3xl" />
        <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-orange-300/45 to-transparent" />

        <div className="relative grid gap-8 xl:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col justify-between rounded-3xl border border-white/[0.07] bg-black/20 p-6">
            <div>
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-orange-300/20 bg-gradient-to-br from-orange-400/25 via-white/[0.06] to-cyan-400/20 text-3xl font-bold text-white shadow-[0_0_34px_rgba(249,115,22,0.18)]">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/70">GEN Monitor Workspace</p>
                  <h2 className="mt-2 truncate text-2xl font-semibold tracking-tight text-white">{name}</h2>
                  <p className="mt-1 truncate text-sm text-white/45">{email}</p>
                </div>
              </div>

              <p className="mt-8 max-w-xl text-sm leading-relaxed text-white/55">
                Manage Jenkins CI/CD monitors, inspect build analysis, and keep deployment health visible from one premium DevOps cockpit.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <StatCard label="Plan" value="Pro" tone="orange" />
              <StatCard label="Status" value="Active" tone="emerald" />
              <StatCard label="Role" value={user.role || 'Owner'} tone="cyan" />
            </div>
          </div>

          <div className="grid gap-5">
            <div className="rounded-3xl border border-white/[0.07] bg-black/20 p-5">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">Account Details</p>
                  <p className="mt-1 text-xs text-white/35">Stored profile information from your signed-in session.</p>
                </div>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">Verified</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <DetailRow label="Display name" value={name} />
                <DetailRow label="Email address" value={email} />
                <DetailRow label="Session expires" value={sessionExpiry} />
                <DetailRow label="Auth provider" value="GEN Monitor" />
              </div>
            </div>

            <div className="rounded-3xl border border-cyan-300/[0.1] bg-cyan-300/[0.025] p-5">
              <p className="text-sm font-semibold text-white">Security Snapshot</p>
              <div className="mt-4 space-y-3">
                {[
                  ['Token protected routes', 'Enabled'],
                  ['Socket registration', 'Email scoped'],
                  ['Jenkins credential storage', 'Managed in Settings'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.06] bg-black/15 px-4 py-3">
                    <span className="text-sm text-white/50">{label}</span>
                    <span className="text-xs font-semibold text-cyan-200">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
