/** Simple generic "bit" wordmark badge for the mock payment flow. */
export function BitBadge({ className = '' }: { className?: string }) {
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center rounded-lg bg-bit px-2 py-0.5 text-sm font-extrabold lowercase tracking-tight text-night-950 ${className}`}
    >
      bit
    </span>
  );
}
