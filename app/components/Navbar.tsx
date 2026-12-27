"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ThemeToggle } from "@/app/components/ThemeToggle";

function withQuery(path: string, searchParams: URLSearchParams): string {
  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
}

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const calendarActive = pathname === "/calendar";

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link className="navbar-brand" href={withQuery("/", params)}>
          Seeded
        </Link>
        <div className="navbar-actions">
          <nav aria-label="Main">
            <Link
              className={calendarActive ? "navbar-link active" : "navbar-link"}
              href={withQuery("/calendar", params)}
              aria-current={calendarActive ? "page" : undefined}
            >
              Calendar
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
