import { formatShortDate } from "@/lib/format";
import type { ForecastResult } from "@/lib/weather";
import { parseIsoDate } from "@/lib/dates";

function weekdayLabel(isoDate: string, country: "US" | "CA"): string {
  return new Intl.DateTimeFormat(country === "CA" ? "en-CA" : "en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(parseIsoDate(isoDate));
}

function shortDay(isoDate: string): string {
  return formatShortDate(isoDate).replace(/, \d{4}$/, "");
}

export function WeatherStrip({
  forecast,
  country,
}: {
  forecast: ForecastResult;
  country: "US" | "CA";
}) {
  return (
    <section className="weather-strip" aria-labelledby="weather-heading">
      <div className="weather-strip-header">
        <h2 id="weather-heading">10-day weather</h2>
        <p className="help">
          Forecast for this place. Weather varies, and frost can still come on a clear night.
        </p>
      </div>
      {forecast.ok ? (
        <ol className="weather-days">
          {forecast.days.map((day) => (
            <li key={day.date} className="weather-day">
              <p className="weather-weekday">{weekdayLabel(day.date, country)}</p>
              <p className="weather-date">{shortDay(day.date)}</p>
              <p className="weather-condition">{day.condition}</p>
              <p className="weather-temps">
                <span>
                  {day.high}°{forecast.unit}
                </span>
                <span className="weather-low">
                  {day.low}°{forecast.unit}
                </span>
              </p>
              {day.precipChance !== null ? (
                <p className="weather-precip">{day.precipChance}% precip</p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="help">{forecast.error}</p>
      )}
      <p className="weather-credit">
        Weather data by{" "}
        <a href="https://open-meteo.com/" rel="noreferrer">
          Open-Meteo.com
        </a>
      </p>
    </section>
  );
}
