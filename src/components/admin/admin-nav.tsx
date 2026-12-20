import Link from "next/link";

const LINKS = [
  { href: "/admin", label: "Cockpit" },
  { href: "/admin/moderation", label: "Moderation" },
  { href: "/admin/haendler", label: "Händler" },
  { href: "/admin/nutzer", label: "Nutzer" },
  { href: "/admin/dsa", label: "DSA" },
  { href: "/admin/finanzen", label: "Finanzen" },
  { href: "/admin/taxonomie", label: "Taxonomie" },
  { href: "/admin/cms", label: "CMS" },
  { href: "/admin/ads", label: "Ads" },
  { href: "/admin/system", label: "System" },
];

export function AdminNav() {
  return (
    <nav aria-label="Adminnavigation" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="hover:bg-muted inline-flex h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium">
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
