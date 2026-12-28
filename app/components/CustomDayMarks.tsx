"use client";

import { useEffect } from "react";
import {
  CUSTOM_CHANGE_EVENT,
  CUSTOM_ENTRIES_KEY,
  datesWithEntries,
  parseCustomStore,
} from "@/lib/custom-entries";

function applyMarks(location: string) {
  const dates = new Set(datesWithEntries(parseCustomStore(window.localStorage.getItem(CUSTOM_ENTRIES_KEY)), location));
  document.querySelectorAll<HTMLElement>("[data-day]").forEach((cell) => {
    const date = cell.dataset.day;
    const marked = Boolean(date && dates.has(date));
    cell.classList.toggle("has-custom", marked);
    const existing = cell.querySelector(".custom-mark");
    if (marked && !existing) {
      const mark = document.createElement("span");
      mark.className = "custom-mark";
      mark.textContent = "Yours";
      cell.append(mark);
    } else if (!marked && existing) {
      existing.remove();
    }
  });
}

export function CustomDayMarks({ location }: { location: string }) {
  useEffect(() => {
    applyMarks(location);
    function sync() {
      applyMarks(location);
    }
    window.addEventListener(CUSTOM_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CUSTOM_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [location]);

  return null;
}
