/** The Trailnote mark: a mountain line with a flag at the top. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#2f6b45" />
      <path d="M4 18l5.5-7 3 3.5L15 9l5 9z" fill="#dcebe1" />
      <path d="M15 9V4.5l3 1.2-3 1.2" stroke="#ffffff" strokeWidth="1.4" fill="#c0262d" strokeLinejoin="round" />
    </svg>
  );
}
