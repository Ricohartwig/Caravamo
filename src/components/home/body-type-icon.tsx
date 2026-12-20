export function BodyTypeIcon({ type }: { type: string }) {
  const common = {
    viewBox: "0 0 48 48",
    className: "text-primary size-10",
    "aria-hidden": true as const,
  };

  switch (type) {
    case "caravan":
      return (
        <svg {...common}>
          <rect x="8" y="16" width="28" height="16" rx="3" fill="currentColor" />
          <circle cx="16" cy="34" r="3" fill="currentColor" />
          <path d="M36 24h6" stroke="currentColor" strokeWidth="3" />
        </svg>
      );
    case "cabin":
      return (
        <svg {...common}>
          <path d="M8 30 24 12l16 18H8Z" fill="currentColor" />
          <rect x="14" y="30" width="20" height="8" fill="currentColor" />
        </svg>
      );
    case "offroad":
      return (
        <svg {...common}>
          <path d="M8 28h32l-4-10H16L8 28Z" fill="currentColor" />
          <circle cx="16" cy="32" r="4" fill="currentColor" />
          <circle cx="32" cy="32" r="4" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="7" y="16" width="30" height="14" rx="3" fill="currentColor" />
          <path d="M37 22h5v8h-5" fill="currentColor" />
          <circle cx="16" cy="33" r="3.2" fill="currentColor" />
          <circle cx="31" cy="33" r="3.2" fill="currentColor" />
        </svg>
      );
  }
}
