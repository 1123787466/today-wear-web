import { WEATHER_FALLBACK_KEY } from "./constants";

export interface WeatherSnapshot {
  temperatureC: number;
  weatherCode: number;
  windKmh: number;
  isFromFallbackLocation: boolean;
  cityLabel: string | null;
}

interface FallbackCoords {
  lat: number;
  lon: number;
  name: string;
}

function loadFallback(): FallbackCoords | null {
  try {
    const raw = localStorage.getItem(WEATHER_FALLBACK_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FallbackCoords;
  } catch {
    return null;
  }
}

export function saveFallbackCity(lat: number, lon: number, name: string): void {
  localStorage.setItem(
    WEATHER_FALLBACK_KEY,
    JSON.stringify({ lat, lon, name }),
  );
}

export async function geocodeCity(
  query: string,
): Promise<{ lat: number; lon: number; name: string } | null> {
  const q = query.trim();
  if (!q) return null;
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=zh`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    results?: { latitude: number; longitude: number; name?: string }[];
  };
  const r = data.results?.[0];
  if (!r) return null;
  return {
    lat: r.latitude,
    lon: r.longitude,
    name: r.name ?? q,
  };
}

export async function fetchWeather(
  lat: number,
  lon: number,
  cityLabel: string | null,
  isFallback: boolean,
): Promise<WeatherSnapshot> {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("天气请求失败");
  const json = (await res.json()) as {
    current: {
      temperature_2m: number;
      weather_code: number;
      wind_speed_10m?: number;
    };
  };
  const c = json.current;
  return {
    temperatureC: c.temperature_2m,
    weatherCode: c.weather_code,
    windKmh: c.wind_speed_10m ?? 0,
    isFromFallbackLocation: isFallback,
    cityLabel,
  };
}

/** 先尝试定位，失败则用保存的城市，再默认上海 */
export async function loadWeatherForUser(): Promise<WeatherSnapshot> {
  const fallback = loadFallback();
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      resolveDefault(fallback).then(resolve).catch(reject);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather(
          pos.coords.latitude,
          pos.coords.longitude,
          "当前位置",
          false,
        )
          .then(resolve)
          .catch(() => resolveDefault(fallback).then(resolve).catch(reject));
      },
      () => {
        resolveDefault(fallback).then(resolve).catch(reject);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600_000 },
    );
  });
}

async function resolveDefault(fallback: FallbackCoords | null): Promise<WeatherSnapshot> {
  if (fallback) {
    return fetchWeather(fallback.lat, fallback.lon, fallback.name, true);
  }
  return fetchWeather(31.2304, 121.4737, "上海", true);
}
