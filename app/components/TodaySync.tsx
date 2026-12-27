"use client";

import { useEffect } from "react";

function localToday(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TodaySync({ code, today }: { code: string; today?: string }) {
  useEffect(() => {
    if (today) return;
    const params = new URLSearchParams(window.location.search);
    params.set("code", code);
    params.set("today", localToday());
    window.location.replace(`${window.location.pathname}?${params.toString()}`);
  }, [code, today]);

  return null;
}
