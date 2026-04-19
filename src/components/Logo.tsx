export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dropGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="oklch(0.51 0.22 280)" />
          <stop offset="100%" stopColor="oklch(0.62 0.19 254)" />
        </linearGradient>
      </defs>
      <path
        d="M16 2 C16 2 4 18 4 26 a12 12 0 0 0 24 0 C28 18 16 2 16 2 Z"
        fill="url(#dropGrad)"
      />
      <ellipse cx="12" cy="22" rx="3" ry="5" fill="white" opacity="0.35" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Logo className="h-7 w-7" />
      <span className="text-xl font-bold tracking-tight">Droplet</span>
    </div>
  );
}
