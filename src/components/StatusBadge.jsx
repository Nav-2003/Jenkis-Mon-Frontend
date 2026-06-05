export default function StatusBadge({ status = 'Active' }) {
  const normalizedStatus = status.toLowerCase()
  const isFailed = ['failed', 'failure', 'error', 'offline', 'inactive'].includes(normalizedStatus)
  const isPending = ['pending', 'queued', 'unknown'].includes(normalizedStatus)
  const style = isFailed
    ? 'border-red-500/30 bg-red-500/10 text-red-400'
    : isPending
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
  const dotStyle = isFailed
    ? 'bg-red-400 shadow-[0_0_6px_rgba(248,113,113,0.8)]'
    : isPending
      ? 'bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.8)]'
      : 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${style}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />
      {status}
    </span>
  )
}
