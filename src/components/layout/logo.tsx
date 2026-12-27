import Link from "next/link";
import { cn } from "@/lib/utils";

export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 48 32" aria-hidden className={className}>
    <path d="M2 25V8a5 5 0 0 1 5-5h22.500a7 7 0 0 1 5.800 3.100L40 13l4 1.800a3.500 3.500 0 0 1 2 3.200V25a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" fill="currentColor" />
    <path d="M8 9h10v7H8zM22 9h7.200a2 2 0 0 1 1.700.900L35 16H22z" fill="var(--color-accent)" />
    <circle cx="12" cy="27" r="4.500" fill="currentColor" stroke="var(--logo-cut, #fff)" strokeWidth="2" /><circle cx="37" cy="27" r="4.500" fill="currentColor" stroke="var(--logo-cut, #fff)" strokeWidth="2" />
  </svg>
);

export const Logo = ({ className }: { className?: string }) => (
  <Link href="/" className={cn("flex items-center gap-2.5 font-display text-[1.65rem] leading-none font-bold tracking-tight text-primary", className)}>
    <LogoMark className="h-7 w-auto" />Caravamo
  </Link>
);
