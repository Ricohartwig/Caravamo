import Link from "next/link";

export function CaravamoLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="text-primary inline-flex items-center gap-2">
      <svg
        viewBox="0 0 48 48"
        className="size-10"
        role="img"
        aria-label="Caravamo"
      >
        <circle cx="24" cy="24" r="23" fill="#1b4332" />
        <path d="M12 28c0-6 4.5-11 12-11s12 5 12 11v3H12v-3Z" fill="#f8f7f4" />
        <circle cx="18" cy="32" r="2.4" fill="#1b4332" />
        <circle cx="30" cy="32" r="2.4" fill="#1b4332" />
        <path d="M20 21h8v4h-8z" fill="#a33e1c" />
      </svg>
      {compact ? (
        <span className="sr-only">Caravamo Startseite</span>
      ) : (
        <span className="text-lg font-semibold tracking-tight">Caravamo</span>
      )}
    </Link>
  );
}
