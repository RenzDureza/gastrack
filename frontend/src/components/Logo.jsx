// Swap this file to change the logo everywhere.
export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--cyan)" />
      <path d="M16 6.5c-3.6 4.4-6.5 8-6.5 11.2a6.5 6.5 0 0 0 13 0c0-3.200-2.900-6.800-6.500-11.200z" fill="var(--bg)" />
      <path d="M13 18.500a3.200 3.200 0 0 0 2.500 3.100" fill="none" stroke="var(--cyan)" strokeWidth="1.600" strokeLinecap="round" />
    </svg>
  )
}
