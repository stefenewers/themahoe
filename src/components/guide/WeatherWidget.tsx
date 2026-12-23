"use client";

import { useEffect, useState } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Moon,
  Snowflake,
  Sun,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { property } from "@/config/property";

interface Forecast {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
    is_day: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
  };
}

/** WMO weather interpretation codes → label + icon. */
function describe(code: number, isDay = true): { label: string; Icon: LucideIcon } {
  if (code === 0) return { label: "Clear", Icon: isDay ? Sun : Moon };
  if (code <= 2) return { label: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { label: "Overcast", Icon: Cloud };
  if (code <= 48) return { label: "Fog", Icon: CloudFog };
  if (code <= 57) return { label: "Drizzle", Icon: CloudDrizzle };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: code >= 80 ? "Showers" : "Rain", Icon: CloudRain };
  if (code <= 77 || code === 85 || code === 86) return { label: "Snow", Icon: Snowflake };
  return { label: "Thunderstorms", Icon: CloudLightning };
}

const UNIT_KEY = "mahoe_temp_unit";

export function WeatherWidget() {
  const [data, setData] = useState<Forecast | null>(null);
  const [error, setError] = useState(false);
  const [unit, setUnit] = useState<"F" | "C">(() =>
    typeof window !== "undefined" && localStorage.getItem(UNIT_KEY) === "C" ? "C" : "F",
  );

  useEffect(() => {
    const { lat, lng } = property.location;
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lng),
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: property.timezone,
      forecast_days: "5",
    });
    const ctrl = new AbortController();
    fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch((e) => e?.name !== "AbortError" && setError(true));
    return () => ctrl.abort();
  }, []);

  const t = (c: number) => Math.round(unit === "F" ? (c * 9) / 5 + 32 : c);
  const switchUnit = (u: "F" | "C") => {
    setUnit(u);
    localStorage.setItem(UNIT_KEY, u);
  };

  if (error)
    return (
      <p className="mb-4 rounded-2xl bg-surface p-4 text-sm text-muted">
        The live forecast couldn&rsquo;t load right now. Kingston is warm year-round — typically 24–32&nbsp;°C (75–90&nbsp;°F).
      </p>
    );

  if (!data)
    return <div className="mb-4 h-[218px] animate-pulse rounded-2xl bg-gradient-to-br from-brand-soft to-brand-tint" aria-label="Loading weather" />;

  const now = describe(data.current.weather_code, data.current.is_day === 1);

  return (
    <section className="mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-brand-press text-white" aria-label="Kingston weather">
      <div className="flex items-start justify-between p-4 pb-2">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-wider text-white/80">Kingston, Jamaica · now</p>
          <div className="mt-1 flex items-center gap-3">
            <now.Icon className="size-11" strokeWidth={1.25} aria-hidden />
            <span className="text-[44px] font-bold leading-none">{t(data.current.temperature_2m)}°</span>
          </div>
          <p className="mt-1 text-[15px] font-semibold">{now.label}</p>
        </div>
        <div className="flex rounded-full bg-black/15 p-0.5 text-[13px] font-bold" role="group" aria-label="Temperature unit">
          {(["F", "C"] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => switchUnit(u)}
              aria-pressed={unit === u}
              className={`rounded-full px-3 py-1 ${unit === u ? "bg-white text-brand-press" : "text-white/90"}`}
            >
              °{u}
            </button>
          ))}
        </div>
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 px-4 pb-3 text-[13px] text-white/90">
        <span>Feels like {t(data.current.apparent_temperature)}°</span>
        <span className="inline-flex items-center gap-1">
          <Droplets className="size-3.5" aria-hidden /> {data.current.relative_humidity_2m}%
        </span>
        <span className="inline-flex items-center gap-1">
          <Wind className="size-3.5" aria-hidden /> {Math.round(data.current.wind_speed_10m)} km/h
        </span>
      </p>
      <ol className="grid grid-cols-5 border-t border-white/20 bg-black/10">
        {data.daily.time.map((day, i) => {
          const d = describe(data.daily.weather_code[i]);
          const label = i === 0 ? "Today" : new Date(`${day}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" });
          const rain = data.daily.precipitation_probability_max[i];
          return (
            <li key={day} className="flex flex-col items-center gap-1 py-3 text-center">
              <span className="text-[12px] font-bold uppercase tracking-wide text-white/85">{label}</span>
              <d.Icon className="size-6" strokeWidth={1.5} aria-label={d.label} />
              <span className="text-[14px] font-bold">
                {t(data.daily.temperature_2m_max[i])}°<span className="font-normal text-white/75"> {t(data.daily.temperature_2m_min[i])}°</span>
              </span>
              {rain != null && <span className="text-[11px] text-white/80">{rain}% rain</span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
