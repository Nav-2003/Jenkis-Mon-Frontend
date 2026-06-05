export default function HomePage({ onCreateAutomation, onExistingAutomation }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-8">
      <div className="mb-12 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          DevOps Dashboard
        </p>
        <h1 className="page-title text-3xl md:text-4xl">Jenkins Automation</h1>
        <p className="page-subtitle mt-2 max-w-sm">
          Create monitors, track builds, and watch live pipeline logs in one place.
        </p>
      </div>

      <div className="flex w-full max-w-md flex-col gap-4">
        <button type="button" onClick={onCreateAutomation} className="action-card group">
          <span className="action-card-icon">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </span>
          <span>
            <span className="block text-lg font-semibold text-white group-hover:text-accent transition-colors">
              Create Automation
            </span>
            <span className="mt-0.5 block text-sm text-white/45">
              Connect Jenkins & start monitoring
            </span>
          </span>
          <svg
            className="ml-auto h-5 w-5 text-white/20 transition-transform group-hover:translate-x-1 group-hover:text-accent"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <button type="button" onClick={onExistingAutomation} className="action-card group">
          <span className="action-card-icon bg-cyan-500/10 text-cyan-400">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 10h16M4 14h16M4 18h16"
              />
            </svg>
          </span>
          <span>
            <span className="block text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors">
              Existing Automation
            </span>
            <span className="mt-0.5 block text-sm text-white/45">
              View and open saved monitors
            </span>
          </span>
          <svg
            className="ml-auto h-5 w-5 text-white/20 transition-transform group-hover:translate-x-1 group-hover:text-cyan-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
