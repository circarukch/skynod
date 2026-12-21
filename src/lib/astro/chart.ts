import type { BirthDetails } from "../birth-details";
import {
  DASHA_ORDER,
  DASHA_YEARS,
  GRAHAS,
  NAKSHATRAS,
  NAKSHATRA_SPAN,
  PADA_SPAN,
  SIGN_LORDS,
  type GrahaId,
} from "./constants";
import { MakeTime, lahiriAyanamsa, lahiriAyanamsaMean, norm360, tropicalAscendant, tropicalLongitude } from "./ephemeris";
import { tzOffsetMinutes, zonedTimeToUtc } from "./time";

export interface NakshatraInfo {
  index: number; // 0..26
  name: string;
  pada: number; // 1..4
  lord: GrahaId;
}

export interface Position {
  /** Sidereal longitude, 0..360 */
  longitude: number;
  sign: number; // 0 = Aries
  degreeInSign: number;
  nakshatra: NakshatraInfo;
}

export interface GrahaPosition extends Position {
  id: GrahaId;
  retrograde: boolean;
  /** Whole-sign house from the Lagna, 1..12 */
  house: number;
}

export interface DashaPeriod {
  lord: GrahaId;
  start: Date;
  end: Date;
  sub?: DashaPeriod[];
}

export interface Kundali {
  utc: Date;
  utcOffsetMinutes: number;
  /** Mean Lahiri ayanamsa, for display */
  ayanamsa: number;
  /** null when the birth time is unknown */
  lagna: Position | null;
  grahas: GrahaPosition[];
  moonSign: number;
  sunSign: number;
  nakshatra: NakshatraInfo;
  dashas: DashaPeriod[];
}

export function nakshatraOf(longitude: number): NakshatraInfo {
  const index = Math.min(26, Math.floor(longitude / NAKSHATRA_SPAN));
  const pada = Math.min(4, Math.floor((longitude - index * NAKSHATRA_SPAN) / PADA_SPAN) + 1);
  return { index, name: NAKSHATRAS[index], pada, lord: DASHA_ORDER[index % 9] };
}

function position(longitude: number): Position {
  const lon = norm360(longitude);
  const sign = Math.floor(lon / 30);
  return { longitude: lon, sign, degreeInSign: lon - sign * 30, nakshatra: nakshatraOf(lon) };
}

const YEAR_MS = 365.25 * 86400000;
const addYears = (d: Date, years: number) => new Date(d.getTime() + years * YEAR_MS);

/** Vimshottari Mahadashas (with Antardashas) from birth, covering 120 years. */
export function vimshottari(moonLongitude: number, birth: Date): DashaPeriod[] {
  const nak = nakshatraOf(norm360(moonLongitude));
  const fractionElapsed = (norm360(moonLongitude) - nak.index * NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const startIdx = DASHA_ORDER.indexOf(nak.lord);
  // The first dasha started before birth; place it on the timeline so sub-periods line up.
  let start = addYears(birth, -fractionElapsed * DASHA_YEARS[nak.lord]);
  const out: DashaPeriod[] = [];
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(startIdx + i) % 9];
    const years = DASHA_YEARS[lord];
    const end = addYears(start, years);
    const sub: DashaPeriod[] = [];
    let subStart = start;
    for (let j = 0; j < 9; j++) {
      const subLord = DASHA_ORDER[(DASHA_ORDER.indexOf(lord) + j) % 9];
      const subEnd = addYears(subStart, (years * DASHA_YEARS[subLord]) / 120);
      sub.push({ lord: subLord, start: subStart, end: subEnd });
      subStart = subEnd;
    }
    out.push({ lord, start, end, sub });
    start = end;
  }
  return out;
}

export function currentDasha(dashas: DashaPeriod[], at: Date) {
  const maha = dashas.find((d) => d.start <= at && at < d.end);
  const antar = maha?.sub?.find((d) => d.start <= at && at < d.end);
  return { maha, antar };
}

export function computeKundali(d: BirthDetails): Kundali {
  // Without a birth time, noon local time keeps the Moon within about 6.5° of its true place.
  const utc = zonedTimeToUtc(d.date, d.timeUnknown ? "12:00" : d.time, d.place.timezone);
  const t = MakeTime(utc);
  const ayanamsa = lahiriAyanamsa(t);
  const sidereal = (tropical: number) => norm360(tropical - ayanamsa);

  const lagna = d.timeUnknown
    ? null
    : position(sidereal(tropicalAscendant(utc, d.place.latitude, d.place.longitude)));
  const houseFrom = lagna ? lagna.sign : null;

  const dayMs = 86400000;
  const grahas: GrahaPosition[] = GRAHAS.map(({ id }) => {
    const lon = sidereal(tropicalLongitude(id, utc));
    let retrograde = id === "Rahu" || id === "Ketu";
    if (id !== "Sun" && id !== "Moon" && !retrograde) {
      const before = tropicalLongitude(id, new Date(utc.getTime() - dayMs / 2));
      const after = tropicalLongitude(id, new Date(utc.getTime() + dayMs / 2));
      retrograde = norm360(after - before + 180) - 180 < 0;
    }
    const p = position(lon);
    // When the Lagna is unknown, houses are counted from the Moon sign (Chandra Lagna).
    return { ...p, id, retrograde, house: 0 };
  });
  const moon = grahas.find((g) => g.id === "Moon")!;
  const sun = grahas.find((g) => g.id === "Sun")!;
  const base = houseFrom ?? moon.sign;
  for (const g of grahas) g.house = ((g.sign - base + 12) % 12) + 1;

  return {
    utc,
    utcOffsetMinutes: tzOffsetMinutes(utc.getTime(), d.place.timezone),
    ayanamsa: lahiriAyanamsaMean(t),
    lagna,
    grahas,
    moonSign: moon.sign,
    sunSign: sun.sign,
    nakshatra: moon.nakshatra,
    dashas: vimshottari(moon.longitude, utc),
  };
}

export const signLord = (sign: number) => SIGN_LORDS[sign];

export function formatDegrees(deg: number, ascii = false): string {
  const totalSeconds = Math.floor(deg * 3600 + 1e-6);
  const d = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const [mi, se] = ascii ? ["'", '"'] : ["′", "″"];
  return `${d}°${String(m).padStart(2, "0")}${mi}${String(s).padStart(2, "0")}${se}`;
}
