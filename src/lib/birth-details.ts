export type ChartStyle = "north" | "south";

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  /** IANA time zone, e.g. "Asia/Kolkata" */
  timezone: string;
}

export interface BirthDetails {
  name: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM:SS (24 hour; HH:MM also accepted). Empty when the birth time is unknown. */
  time: string;
  timeUnknown: boolean;
  place: Place;
  chartStyle: ChartStyle;
}

export type BirthDetailsErrors = Partial<
  Record<"name" | "date" | "time" | "place", string>
>;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
export const MIN_YEAR = 1900;

export function validateBirthDetails(
  d: Partial<BirthDetails>,
  today: Date = new Date(),
): BirthDetailsErrors {
  const errors: BirthDetailsErrors = {};

  if (!d.name || d.name.trim().length < 2) {
    errors.name = "Please enter a name (at least 2 letters).";
  } else if (d.name.trim().length > 60) {
    errors.name = "Name is too long.";
  }

  if (!d.date || !DATE_RE.test(d.date)) {
    errors.date = "Please enter your date of birth.";
  } else {
    const [y, m, day] = d.date.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, day));
    const valid =
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === day;
    const todayUtc = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    if (!valid) errors.date = "That date does not exist.";
    else if (y < MIN_YEAR) errors.date = `Please enter a date after ${MIN_YEAR}.`;
    else if (dt.getTime() > todayUtc) errors.date = "Date of birth cannot be in the future.";
  }

  if (!d.timeUnknown) {
    if (!d.time || !TIME_RE.test(d.time)) {
      errors.time = "Please enter your time of birth, or tick \u201cI don\u2019t know\u201d.";
    }
  }

  const p = d.place;
  if (
    !p ||
    !p.name ||
    !Number.isFinite(p.latitude) ||
    !Number.isFinite(p.longitude) ||
    Math.abs(p.latitude) > 90 ||
    Math.abs(p.longitude) > 180 ||
    !p.timezone
  ) {
    errors.place = "Please pick your place of birth from the list.";
  }

  return errors;
}

export function toSearchParams(d: BirthDetails): URLSearchParams {
  const sp = new URLSearchParams({
    name: d.name.trim(),
    date: d.date,
    time: d.timeUnknown ? "" : d.time,
    place: d.place.name,
    lat: d.place.latitude.toFixed(4),
    lon: d.place.longitude.toFixed(4),
    tz: d.place.timezone,
    style: d.chartStyle,
  });
  if (d.timeUnknown) sp.set("tu", "1");
  return sp;
}

type ParamReader = { get(key: string): string | null };

/** Returns null when the params are missing or invalid. */
export function fromSearchParams(sp: ParamReader): BirthDetails | null {
  const details: BirthDetails = {
    name: sp.get("name") ?? "",
    date: sp.get("date") ?? "",
    time: sp.get("time") ?? "",
    timeUnknown: sp.get("tu") === "1",
    place: {
      name: sp.get("place") ?? "",
      latitude: Number(sp.get("lat")),
      longitude: Number(sp.get("lon")),
      timezone: sp.get("tz") ?? "",
    },
    chartStyle: sp.get("style") === "south" ? "south" : "north",
  };
  if (sp.get("lat") === null || sp.get("lon") === null) return null;
  const errors = validateBirthDetails(details);
  return Object.keys(errors).length === 0 ? details : null;
}

/** Adds a person's details to `sp` with every key prefixed, e.g. "b_name". */
export function toPrefixedParams(d: BirthDetails, prefix: string, sp = new URLSearchParams()): URLSearchParams {
  for (const [k, v] of toSearchParams(d)) sp.set(prefix + k, v);
  return sp;
}

export function fromPrefixedParams(sp: ParamReader, prefix: string): BirthDetails | null {
  return fromSearchParams({ get: (k: string) => sp.get(prefix + k) });
}
