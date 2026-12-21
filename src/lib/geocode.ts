import type { Place } from "./birth-details";

// Free, key-less geocoding service. Calls run in the visitor's browser.
// Docs: https://open-meteo.com/en/docs/geocoding-api
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";

interface OpenMeteoResult {
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
}

export interface PlaceSuggestion extends Place {
  id: string;
}

export function formatPlaceName(r: OpenMeteoResult): string {
  return [r.name, r.admin1 !== r.name ? r.admin1 : undefined, r.country]
    .filter(Boolean)
    .join(", ");
}

export function parseGeocodeResponse(json: unknown): PlaceSuggestion[] {
  const results = (json as { results?: OpenMeteoResult[] })?.results ?? [];
  return results
    .filter((r) => r.timezone && Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
    .map((r) => ({
      id: `${r.latitude},${r.longitude}`,
      name: formatPlaceName(r),
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone as string,
    }));
}

export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `${GEOCODE_URL}?${new URLSearchParams({
    name: q,
    count: "8",
    language: "en",
    format: "json",
  })}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Place search failed (${res.status})`);
  return parseGeocodeResponse(await res.json());
}
