import { addDays, parseIsoDate, utcToday } from "./dates";
import type { Country } from "./types";
import type { Coordinates } from "./coords";

export type WeatherKind = "sun" | "rain" | "cloud" | "snow";

export type ForecastDay = {
  date: string;
  weatherCode: number;
  condition: string;
  high: number;
  low: number;
  precipChance: number | null;
};

export type DayWeather = {
  date: string;
  weatherCode: number;
  condition: string;
  kind: WeatherKind;
};

export type ForecastResult =
  | { ok: true; days: ForecastDay[]; unit: "F" | "C" }
  | { ok: false; error: string };

const WEATHER_LABELS: Record<number, string> = {
  0: "Clear",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Rain showers",
  81: "Rain showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm",
  97: "Thunderstorm",
  99: "Thunderstorm",
};

export function weatherCondition(code: number): string {
  return WEATHER_LABELS[code] ?? "Forecast";
}

export function weatherKind(code: number): WeatherKind {
  if (code === 0 || code === 1) return "sun";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "rain";
  return "cloud";
}

export function weatherKindLabel(kind: WeatherKind): string {
  if (kind === "sun") return "sunny";
  if (kind === "rain") return "rainy";
  if (kind === "snow") return "snow";
  return "cloudy";
}

function lastDateOfMonth(month: string): string {
  const first = parseIsoDate(`${month}-01`);
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0));
  const year = last.getUTCFullYear();
  const monthNumber = String(last.getUTCMonth() + 1).padStart(2, "0");
  const day = String(last.getUTCDate()).padStart(2, "0");
  return `${year}-${monthNumber}-${day}`;
}

type OpenMeteoDaily = {
  time?: unknown;
  weather_code?: unknown;
  temperature_2m_max?: unknown;
  temperature_2m_min?: unknown;
  precipitation_probability_max?: unknown;
};

function asNumberArray(value: unknown): number[] | null {
  if (!Array.isArray(value)) return null;
  const numbers = value.map((item) => (typeof item === "number" ? item : Number(item)));
  return numbers.every((item) => Number.isFinite(item)) ? numbers : null;
}

function asDateArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const dates = value.map((item) => String(item));
  return dates.every((item) => /^\d{4}-\d{2}-\d{2}$/.test(item)) ? dates : null;
}

export function parseForecast(payload: unknown, country: Country): ForecastResult {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Weather forecast is unavailable right now." };
  }

  const daily = (payload as { daily?: OpenMeteoDaily }).daily;
  if (!daily) {
    return { ok: false, error: "Weather forecast is unavailable right now." };
  }

  const dates = asDateArray(daily.time);
  const codes = asNumberArray(daily.weather_code);
  const highs = asNumberArray(daily.temperature_2m_max);
  const lows = asNumberArray(daily.temperature_2m_min);
  const precip = daily.precipitation_probability_max
    ? asNumberArray(daily.precipitation_probability_max)
    : null;

  if (!dates || !codes || !highs || !lows || dates.length < 10) {
    return { ok: false, error: "Weather forecast is unavailable right now." };
  }

  const days: ForecastDay[] = [];
  for (let index = 0; index < 10; index += 1) {
    days.push({
      date: dates[index],
      weatherCode: codes[index],
      condition: weatherCondition(codes[index]),
      high: Math.round(highs[index]),
      low: Math.round(lows[index]),
      precipChance: precip ? Math.round(precip[index]) : null,
    });
  }

  return {
    ok: true,
    days,
    unit: country === "US" ? "F" : "C",
  };
}

export function parseMonthWeather(payload: unknown): Record<string, DayWeather> {
  if (!payload || typeof payload !== "object") return {};
  const daily = (payload as { daily?: OpenMeteoDaily }).daily;
  if (!daily) return {};

  const dates = asDateArray(daily.time);
  const codes = asNumberArray(daily.weather_code);
  if (!dates || !codes || dates.length !== codes.length) return {};

  const weather: Record<string, DayWeather> = {};
  for (let index = 0; index < dates.length; index += 1) {
    const code = codes[index];
    weather[dates[index]] = {
      date: dates[index],
      weatherCode: code,
      condition: weatherCondition(code),
      kind: weatherKind(code),
    };
  }
  return weather;
}

async function fetchOpenMeteo(params: URLSearchParams): Promise<unknown | null> {
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export async function fetchTenDayForecast(
  coordinates: Coordinates,
  country: Country,
): Promise<ForecastResult> {
  const params = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "10",
    timezone: "auto",
    temperature_unit: country === "US" ? "fahrenheit" : "celsius",
  });

  const payload = await fetchOpenMeteo(params);
  if (!payload) {
    return { ok: false, error: "Weather forecast is unavailable right now." };
  }
  return parseForecast(payload, country);
}

export async function fetchMonthWeather(
  coordinates: Coordinates,
  month: string,
): Promise<Record<string, DayWeather>> {
  const today = utcToday();
  const monthStart = `${month}-01`;
  const monthEnd = lastDateOfMonth(month);
  const windowStart = addDays(today, -92);
  const windowEnd = addDays(today, 15);
  const start = monthStart < windowStart ? windowStart : monthStart;
  const end = monthEnd > windowEnd ? windowEnd : monthEnd;
  if (start > end) return {};

  const params = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    daily: "weather_code",
    timezone: "auto",
    start_date: start,
    end_date: end,
  });

  const payload = await fetchOpenMeteo(params);
  return payload ? parseMonthWeather(payload) : {};
}
