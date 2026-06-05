const navItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: 'M4 13h6V4H4v9zm0 7h6v-3H4v3zm10 0h6v-9h-6v9zm0-13h6V4h-6v3z',
  },
  {
    id: 'automations',
    label: 'Automations',
    path: 'M4 6h16M4 12h16M4 18h16',
  },
  {
    id: 'profile',
    label: 'Profile',
    path: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: 'M10.33 4.32c.43-1.76 2.93-1.76 3.36 0a1.73 1.73 0 002.58 1.07c1.55-.94 3.32.83 2.38 2.38a1.73 1.73 0 001.07 2.58c1.76.43 1.76 2.93 0 3.36a1.73 1.73 0 00-1.07 2.58c.94 1.55-.83 3.32-2.38 2.38a1.73 1.73 0 00-2.58 1.07c-.43 1.76-2.93 1.76-3.36 0a1.73 1.73 0 00-2.58-1.07c-1.55.94-3.32-.83-2.38-2.38a1.73 1.73 0 00-1.07-2.58c-1.76-.43-1.76-2.93 0-3.36a1.73 1.73 0 001.07-2.58c-.94-1.55.83-3.32 2.38-2.38a1.73 1.73 0 002.58-1.07zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  },
]

export default function Sidebar({ activeNav, onNavigate }) {
  return (
    <aside className="sticky top-0 flex h-screen w-20 shrink-0 flex-col border-r border-white/[0.06] bg-surface/90 backdrop-blur-xl md:w-60">
      <div className="border-b border-white/[0.06] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-jenkins to-accent shadow-glow">
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-white">GEN Monitor</p>
            <p className="text-[10px] uppercase tracking-widest text-white/40">Jenkins CI</p>
          </div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {navItems.map((item) => {
          const isActive = activeNav === item.id
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-accent-muted text-accent shadow-[inset_0_0_0_1px_rgba(249,115,22,0.25)]'
                  : 'text-white/55 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d={item.path} />
              </svg>
              <span className="hidden md:inline">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="mt-auto hidden border-t border-white/[0.06] p-4 md:block">
        <p className="rounded-lg bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-white/35">
          AI-assisted Jenkins monitoring is online.
        </p>
      </div>
    </aside>
  )
}
