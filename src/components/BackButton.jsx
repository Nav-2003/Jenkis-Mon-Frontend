export default function BackButton({ onClick, label = 'Back' }) {
  return (
    <button type="button" onClick={onClick} className="btn-ghost -ml-2 mb-6">
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      {label}
    </button>
  )
}
