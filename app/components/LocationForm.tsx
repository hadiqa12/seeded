"use client";

import { usePathname } from "next/navigation";
import { FormEvent, useState } from "react";

function localToday(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function LocationForm({
  defaultCode = "",
  error,
}: {
  defaultCode?: string;
  error?: string;
}) {
  const pathname = usePathname();
  const [code, setCode] = useState(defaultCode);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const today = event.currentTarget.elements.namedItem("today");
    if (today instanceof HTMLInputElement) {
      today.value = localToday();
    }
  }

  return (
    <form className="location-form" action={pathname} method="get" onSubmit={onSubmit}>
      <label htmlFor="code">US ZIP or Canadian postal code</label>
      <div className="location-row">
        <input
          id="code"
          name="code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="postal-code"
          inputMode="text"
          spellCheck={false}
          placeholder="02108 or M5V 2T6"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : "code-help"}
        />
        <input type="hidden" name="today" defaultValue="" />
        <button type="submit">Show calendar</button>
      </div>
      <p id="code-help" className="help">
        ZIP+4 is fine. Canadian postal codes need all six characters.
      </p>
      {error ? (
        <p id="code-error" className="error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
