import { Body, MoonPhase, Observer, SearchMoonPhase, SearchRiseSet } from "astronomy-engine";
import type { Place } from "../birth-details";
import { NAKSHATRAS, NAKSHATRA_SPAN, RASHIS } from "./constants";
import { MakeTime, lahiriAyanamsa, norm360, tropicalLongitude } from "./ephemeris";
import { zonedTimeToUtc } from "./time";

export const TITHIS = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami",
  "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi",
] as const;

export const YOGAS = [
  "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula",
  "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana",
  "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti",
] as const;

const MOVABLE_KARANAS = ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"] as const;

export const VARAS = [
  "Ravivara (Sunday)", "Somavara (Monday)", "Mangalavara (Tuesday)", "Budhavara (Wednesday)",
  "Guruvara (Thursday)", "Shukravara (Friday)", "Shanivara (Saturday)",
] as const;

export const LUNAR_MONTHS = [
  "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
  "Ashvayuja", "Kartika", "Margashira", "Pushya", "Magha", "Phalguna",
] as const;

const RITUS = ["Vasanta", "Grishma", "Varsha", "Sharad", "Hemanta", "Shishira"] as const;

export const SAMVATSARAS = [
  "Prabhava", "Vibhava", "Shukla", "Pramoda", "Prajapati", "Angirasa", "Shrimukha", "Bhava", "Yuva", "Dhatu",
  "Ishvara", "Bahudhanya", "Pramathi", "Vikrama", "Vrisha", "Chitrabhanu", "Svabhanu", "Tarana", "Parthiva", "Vyaya",
  "Sarvajit", "Sarvadhari", "Virodhi", "Vikriti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
  "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava", "Shubhakrit", "Shobhakrit", "Krodhi", "Vishvavasu", "Parabhava",
  "Plavanga", "Kilaka", "Saumya", "Sadharana", "Virodhikrit", "Paridhavi", "Pramadicha", "Ananda", "Rakshasa", "Nala",
  "Pingala", "Kalayukti", "Siddharthi", "Raudri", "Durmati", "Dundubhi", "Rudhirodgari", "Raktakshi", "Krodhana", "Akshaya",
] as const;

export function tithiName(index: number): string {
  // index 0..29
  if (index === 14) return "Purnima";
  if (index === 29) return "Amavasya";
  return TITHIS[index % 15];
}

export function karanaName(index: number): string {
  // index 0..59 (half-tithis)
  if (index === 0) return "Kimstughna";
  if (index >= 57) return ["Shakuni", "Chatushpada", "Naga"][index - 57];
  return MOVABLE_KARANAS[(index - 1) % 7];
}

// ---- Angles that define the five limbs -------------------------------------------------

export const sidereal = (id: "Sun" | "Moon", d: Date) => norm360(tropicalLongitude(id, d) - lahiriAyanamsa(MakeTime(d)));
export const tithiAngle = (d: Date) => norm360(tropicalLongitude("Moon", d) - tropicalLongitude("Sun", d));
export const nakshatraAngle = (d: Date) => sidereal("Moon", d);
export const yogaAngle = (d: Date) => norm360(sidereal("Sun", d) + sidereal("Moon", d));

/**
 * Finds when a steadily increasing angle (mod 360) next reaches `target`, searching forward from `start`.
 * Returns null if it does not happen within `maxHours`.
 */
export function findAngle(fn: (d: Date) => number, target: number, start: Date, maxHours = 36): Date | null {
  const ahead = (d: Date) => norm360(target - fn(d)); // degrees still to go
  const stepMs = 60 * 60 * 1000;
  let lo = start.getTime();
  let prev = ahead(start);
  for (let h = 1; h <= maxHours; h++) {
    const t = start.getTime() + h * stepMs;
    const cur = ahead(new Date(t));
    if (cur > prev + 180) {
      // wrapped past the target between lo and t
      let a = lo;
      let b = t;
      while (b - a > 20_000) {
        const m = (a + b) / 2;
        if (ahead(new Date(m)) > 180) b = m;
        else a = m;
      }
      return new Date(Math.round((a + b) / 2));
    }
    lo = t;
    prev = cur;
  }
  return null;
}

export interface LimbSpan {
  index: number;
  name: string;
  /** When this limb ends, or null if it runs past the next sunrise. */
  end: Date | null;
}

/** All values of a limb from `from` until `until`, with their end times. */
function spans(
  fn: (d: Date) => number,
  span: number,
  count: number,
  name: (i: number) => string,
  from: Date,
  until: Date,
): LimbSpan[] {
  const out: LimbSpan[] = [];
  let t = from;
  for (let guard = 0; guard < 4; guard++) {
    const index = Math.floor(fn(t) / span) % count;
    const end = findAngle(fn, ((index + 1) * span) % 360, t, 40);
    if (!end || end >= until) {
      out.push({ index, name: name(index), end: end && end < until ? end : null });
      if (end && end < until) continue;
      break;
    }
    out.push({ index, name: name(index), end });
    t = new Date(end.getTime() + 60_000);
  }
  return out;
}

// ---- Day divisions ---------------------------------------------------------------------

export interface TimeRange {
  start: Date;
  end: Date;
}

// Which eighth of the daytime (1-based), by weekday Sunday..Saturday.
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
const YAMA_PART = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

function part(sunrise: Date, sunset: Date, n: number, of: number): TimeRange {
  const len = (sunset.getTime() - sunrise.getTime()) / of;
  return {
    start: new Date(sunrise.getTime() + (n - 1) * len),
    end: new Date(sunrise.getTime() + n * len),
  };
}

export function kalams(sunrise: Date, sunset: Date, weekday: number) {
  return {
    rahuKalam: part(sunrise, sunset, RAHU_PART[weekday], 8),
    yamagandam: part(sunrise, sunset, YAMA_PART[weekday], 8),
    gulikaKalam: part(sunrise, sunset, GULIKA_PART[weekday], 8),
    abhijit: part(sunrise, sunset, 8, 15),
  };
}

// ---- Lunar month and year --------------------------------------------------------------

/** Amanta lunar month containing `at`: named from the Sun's sidereal sign at the new moon that began it. */
export function lunarMonth(at: Date) {
  const elongation = MoonPhase(at); // degrees since new moon
  const searchFrom = new Date(at.getTime() - (elongation / 360) * 29.6 * 86400000 - 3 * 86400000);
  const start = SearchMoonPhase(0, searchFrom, 10)!.date;
  const next = SearchMoonPhase(0, new Date(start.getTime() + 20 * 86400000), 15)!.date;
  const signAtStart = Math.floor(sidereal("Sun", start) / 30);
  const signAtNext = Math.floor(sidereal("Sun", next) / 30);
  return {
    index: (signAtStart + 1) % 12,
    adhika: signAtStart === signAtNext,
    start,
    end: next,
  };
}

/** Shalivahana Shaka year and 60-year samvatsara (new year at Chaitra Shukla Pratipada / Ugadi). */
export function shakaYear(localYear: number, localMonth: number, monthIndex: number) {
  // Jan-Apr dates still in Pushya, Magha or Phalguna belong to the previous Shaka year.
  const beforeUgadi = localMonth <= 4 && monthIndex >= 9;
  const shaka = localYear - (beforeUgadi || localMonth <= 2 ? 79 : 78);
  return { shaka, samvatsara: SAMVATSARAS[(shaka + 11) % 60] };
}

// ---- The day's Panchangam --------------------------------------------------------------

export interface Panchanga {
  date: string;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  moonrise: Date | null;
  moonset: Date | null;
  weekday: number;
  vara: string;
  tithi: LimbSpan[];
  paksha: "Shukla" | "Krishna";
  nakshatra: LimbSpan[];
  yoga: LimbSpan[];
  karana: LimbSpan[];
  month: { name: string; adhika: boolean };
  ritu: string;
  ayana: "Uttarayana" | "Dakshinayana";
  shaka: number;
  samvatsara: string;
  sunSign: string;
  moonSign: string;
  rahuKalam: TimeRange;
  yamagandam: TimeRange;
  gulikaKalam: TimeRange;
  abhijit: TimeRange;
}

export function computePanchanga(date: string, place: Place): Panchanga {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const midnight = zonedTimeToUtc(date, "00:00", place.timezone);
  const sunrise = SearchRiseSet(Body.Sun, observer, +1, midnight, 1)?.date;
  if (!sunrise) throw new Error("The Sun does not rise on this date at this place.");
  const sunset = SearchRiseSet(Body.Sun, observer, -1, sunrise, 1)!.date;
  const nextSunrise = SearchRiseSet(Body.Sun, observer, +1, sunset, 1)!.date;
  const moonrise = SearchRiseSet(Body.Moon, observer, +1, midnight, 1)?.date ?? null;
  const moonset = SearchRiseSet(Body.Moon, observer, -1, midnight, 1)?.date ?? null;
  const dayEnd = new Date(midnight.getTime() + 86400000);

  const [y, m, d] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

  const tithi = spans(tithiAngle, 12, 30, tithiName, sunrise, nextSunrise);
  const month = lunarMonth(sunrise);
  const { shaka, samvatsara } = shakaYear(y, m, month.index);
  const sunSid = sidereal("Sun", sunrise);

  return {
    date,
    sunrise,
    sunset,
    nextSunrise,
    moonrise: moonrise && moonrise < dayEnd ? moonrise : null,
    moonset: moonset && moonset < dayEnd ? moonset : null,
    weekday,
    vara: VARAS[weekday],
    tithi,
    paksha: tithi[0].index < 15 ? "Shukla" : "Krishna",
    nakshatra: spans(nakshatraAngle, NAKSHATRA_SPAN, 27, (i) => NAKSHATRAS[i], sunrise, nextSunrise),
    yoga: spans(yogaAngle, NAKSHATRA_SPAN, 27, (i) => YOGAS[i], sunrise, nextSunrise),
    karana: spans(tithiAngle, 6, 60, karanaName, sunrise, nextSunrise),
    month: { name: LUNAR_MONTHS[month.index], adhika: month.adhika },
    ritu: RITUS[Math.floor(month.index / 2)],
    ayana: sunSid >= 270 || sunSid < 90 ? "Uttarayana" : "Dakshinayana",
    shaka,
    samvatsara,
    sunSign: RASHIS[Math.floor(sunSid / 30)],
    moonSign: RASHIS[Math.floor(sidereal("Moon", sunrise) / 30)],
    ...kalams(sunrise, sunset, weekday),
  };
}
