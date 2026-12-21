import type { Place } from "./birth-details";

export const DEFAULT_PLACE: Place = {
  name: "Hyderabad, Telangana, India",
  latitude: 17.385,
  longitude: 78.4867,
  timezone: "Asia/Kolkata",
};

type ParamReader = { get(key: string): string | null };

export function placeFromParams(sp: ParamReader): Place | null {
  const lat = Number(sp.get("lat"));
  const lon = Number(sp.get("lon"));
  const tz = sp.get("tz");
  const name = sp.get("place");
  if (!name || !tz || sp.get("lat") === null || sp.get("lon") === null) return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { name, latitude: lat, longitude: lon, timezone: tz };
}

export function placeToParams(p: Place, sp = new URLSearchParams()): URLSearchParams {
  sp.set("place", p.name);
  sp.set("lat", p.latitude.toFixed(4));
  sp.set("lon", p.longitude.toFixed(4));
  sp.set("tz", p.timezone);
  return sp;
}

const STORAGE_KEY = "skynod:place";

export function loadSavedPlace(): Place | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Place;
    return placeFromParams(placeToParams(p));
  } catch {
    return null;
  }
}

export function savePlace(p: Place) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // storage may be unavailable (private mode); ignore
  }
}
