"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function AccountNav({ links }: { links: { href: string; label: string; count?: number }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Konto" className="scrollbar-none -mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1 border-b lg:grid lg:border-b-0">
        {links.map((l) => {
          const active = l.href === "/konto" ? path === "/konto" || path.startsWith("/konto/inserate") : path.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link href={l.href} aria-current={active ? "page" : undefined} className={cn("flex items-center justify-between gap-2 px-3 py-2.5 font-medium whitespace-nowrap hover:bg-muted max-lg:-mb-px max-lg:border-b-3 max-lg:border-transparent lg:rounded-md", active && "font-semibold max-lg:border-accent lg:bg-primary lg:text-white lg:hover:bg-primary")}>
                {l.label}{Boolean(l.count) && <span className="nums grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-sm font-bold text-accent-foreground">{l.count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
