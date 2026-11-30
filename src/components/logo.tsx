type LogoProps = {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
};

export function Logo({ className = "", compact = false, inverted = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="7" fill="#0066ff" />
        <rect x="6" y="17" width="4" height="6" rx="1" fill="#fff" />
        <rect x="12" y="13" width="4" height="10" rx="1" fill="#fff" />
        <rect x="18" y="9" width="4" height="14" rx="1" fill="#fff" />
        <circle cx="20" cy="5.5" r="1.6" fill="#ff6600" />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${inverted ? "text-white" : ""} ${
          compact ? "hidden min-[400px]:inline" : ""
        }`}
      >
        BoostCentral
      </span>
    </span>
  );
}
