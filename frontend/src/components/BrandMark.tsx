export function BrandMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 4h13l6 6v18H7z" />
      <path d="M19.5 4.5V11H26" />
      <path d="m12 19 3.5 3.5L21.5 16" />
    </svg>
  )
}