import BackButton from '../components/BackButton'
import StatusBadge from '../components/StatusBadge'

export default function AutomationListPage({
  automations,
  error,
  isLoading,
  onSelect,
  onBack,
}) {
  return (
    <div className="w-full px-8 py-10">
      <div className="mx-auto w-full max-w-[1250px]">
        <BackButton onClick={onBack} />

        <div className="mb-10">
          <h1 className="page-title">Your automations</h1>
          <p className="page-subtitle">
            {isLoading
              ? 'Loading monitors...'
              : automations.length === 0
              ? 'No monitors configured yet.'
              : `${automations.length} monitor${automations.length === 1 ? '' : 's'} running`}
          </p>
        </div>

        {error && (
          <p className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {isLoading ? (
          <div className="glass-card px-8 py-14 text-center text-white/50">
            Loading automations...
          </div>
        ) : automations.length === 0 ? (
          <div className="glass-card flex flex-col items-center px-8 py-14 text-center">
            <p className="text-white/60">No automations yet</p>
            <p className="mt-1 text-sm text-white/35">
              Create one from the home screen.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {automations.map((automation) => (
              <li key={automation.id}>
                <button
                  type="button"
                  onClick={() => onSelect(automation.id)}
                  className="group flex h-[190px] w-full flex-col justify-between rounded-3xl border border-white/10 bg-[#14191f]/90 p-6 text-left shadow-xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-orange-400/40 hover:bg-[#171d24]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400 transition-transform group-hover:scale-105">
                      <svg
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>

                    <StatusBadge status={automation.status} />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300/70">
                      Automation
                    </p>

                    <p className="mt-2 truncate text-xl font-semibold text-white transition-colors group-hover:text-orange-400">
                      {automation.keyPrefix}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-4 text-sm font-medium text-white/45">
                    <span>View build logs</span>

                    <svg
                      className="h-5 w-5 text-white/25 transition-all group-hover:translate-x-1 group-hover:text-orange-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}