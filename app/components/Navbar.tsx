"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ThemeToggle } from "@/app/components/ThemeToggle";

function withQuery(path: string, searchParams: URLSearchParams): string {
  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
}

const LINKS = [
  { href: "/calendar", label: "Calendar" },
  { href: "/seeds", label: "Add Seeds" },
  { href: "/weather", label: "Weather" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link className="navbar-brand" href={withQuery("/", params)}>
          <img className="navbar-logo" src="/logo.png" alt="" width={28} height={108} />
          Seeded
        </Link>
        <div className="navbar-actions">
          <nav aria-label="Main">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  className={active ? "navbar-link active" : "navbar-link"}
                  href={withQuery(link.href, params)}
                  aria-current={active ? "page" : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
