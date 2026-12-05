export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0369a1" />
      <path d="M4 24 12 11l4 6 3-4 9 11z" fill="#fff" />
      <path d="m12 11 2.2 3.3-2.2 1.6-2-1.7z" fill="#bae6fd" />
    </svg>
  );
}
