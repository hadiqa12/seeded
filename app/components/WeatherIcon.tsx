import type { WeatherKind } from "@/lib/weather";

const LABELS: Record<WeatherKind, string> = {
  sun: "Sunny",
  rain: "Rainy",
  cloud: "Cloudy",
  snow: "Snow",
};

export function WeatherIcon({ kind }: { kind: WeatherKind }) {
  return (
    <span className={`month-day-weather ${kind}`} title={LABELS[kind]} aria-hidden="true">
      {kind === "sun" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6" />
        </svg>
      ) : null}
      {kind === "rain" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4.5 12.2a7.5 7.5 0 0 1 15 0H4.5Z" />
          <path d="M12 12.2v6.2a2 2 0 0 1-3.4 1.4" />
        </svg>
      ) : null}
      {kind === "cloud" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M7.2 17.5h9.4A3.9 3.9 0 0 0 16.4 10 5.2 5.2 0 0 0 6.7 11.2 3.5 3.5 0 0 0 7.2 17.5Z" />
        </svg>
      ) : null}
      {kind === "snow" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3.5v17M5.2 7.2l13.6 9.6M18.8 7.2 5.2 16.8" />
          <path d="M12 6.2 10.4 4.8M12 6.2l1.6-1.4M12 17.8l-1.6 1.4M12 17.8l1.6 1.4" />
        </svg>
      ) : null}
    </span>
  );
}
