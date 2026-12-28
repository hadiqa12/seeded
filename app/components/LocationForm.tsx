"use client";

import { FormEvent, KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { LocationSuggestion } from "@/lib/suggest";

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
  const listId = useId();
  const [query, setQuery] = useState(defaultCode);
  const [code, setCode] = useState(defaultCode);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [edited, setEdited] = useState(false);
  const skipSearch = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const codeRef = useRef(defaultCode);

  useEffect(() => {
    setQuery(defaultCode);
    setCode(defaultCode);
    codeRef.current = defaultCode;
    setEdited(false);
  }, [defaultCode]);

  useEffect(() => {
    if (skipSearch.current) {
      skipSearch.current = false;
      return;
    }
    if (!edited) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    const value = query.trim();
    if (value.length < 1) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const handle = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/suggest?q=${encodeURIComponent(value)}`);
        const data = (await response.json()) as { suggestions?: LocationSuggestion[] };
        const next = data.suggestions ?? [];
        setSuggestions(next);
        setOpen(next.length > 0);
        setActiveIndex(next.length ? 0 : -1);
      } catch {
        setSuggestions([]);
        setOpen(false);
      }
    }, 120);

    return () => window.clearTimeout(handle);
  }, [query, edited]);

  function choose(suggestion: LocationSuggestion) {
    skipSearch.current = true;
    codeRef.current = suggestion.code;
    setQuery(suggestion.label);
    setCode(suggestion.code);
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    const hidden = formRef.current?.elements.namedItem("code");
    if (hidden instanceof HTMLInputElement) hidden.value = suggestion.code;
    formRef.current?.requestSubmit();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const today = event.currentTarget.elements.namedItem("today");
    if (today instanceof HTMLInputElement) {
      today.value = localToday();
    }
    const submitted = event.currentTarget.elements.namedItem("code");
    if (submitted instanceof HTMLInputElement) {
      submitted.value = codeRef.current.trim() || query.trim();
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      choose(suggestions[activeIndex]!);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <form ref={formRef} className="location-form" action={pathname} method="get" onSubmit={onSubmit}>
      <label htmlFor="location-query">City or ZIP code</label>
      <div className="location-row">
        <div className="suggest-wrap">
          <input
            id="location-query"
            value={query}
            onChange={(event) => {
              setEdited(true);
              setQuery(event.target.value);
              setCode(event.target.value);
              codeRef.current = event.target.value;
            }}
            onKeyDown={onKeyDown}
            onFocus={() => {
              if (suggestions.length) setOpen(true);
            }}
            autoComplete="off"
            inputMode="text"
            spellCheck={false}
            placeholder="Boston or 02108"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "code-error" : "code-help"}
          />
          {open ? (
            <ul id={listId} className="suggest-list" role="listbox">
              {suggestions.map((suggestion, index) => (
                <li key={`${suggestion.kind}-${suggestion.code}-${suggestion.label}`} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    className={index === activeIndex ? "suggest-option active" : "suggest-option"}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(suggestion)}
                  >
                    {suggestion.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <input type="hidden" name="code" value={code} />
        <input type="hidden" name="today" defaultValue="" />
        <button type="submit">Look up</button>
      </div>
      <p id="code-help" className="help">
        Start typing a city or ZIP code. Canadian postal codes still work.
      </p>
      {error ? (
        <p id="code-error" className="error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
