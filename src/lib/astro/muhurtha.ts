import type { Place } from "../birth-details";
import { NAKSHATRAS, NAKSHATRA_SPAN } from "./constants";
import { MakeTime, lahiriAyanamsa, norm360, tropicalLongitude } from "./ephemeris";
import {
  LUNAR_MONTHS,
  VARAS,
  YOGAS,
  computePanchanga,
  karanaName,
  lunarMonth,
  nakshatraAngle,
  tithiAngle,
  tithiName,
  yogaAngle,
  type Panchanga,
  type TimeRange,
} from "./panchanga";

export interface MuhurthaRules {
  id: string;
  title: string;
  description: string;
  /** Lunar month indexes (0 = Chaitra) that are allowed. */
  months: number[];
  /** Tithi numbers within a paksha, 1..15 (15 = Purnima / Amavasya). */
  tithis: number[];
  /** Allow Krishna paksha tithis too (otherwise only Shukla). */
  krishnaPaksha: boolean;
  nakshatras: number[];
  /** Weekdays allowed, 0 = Sunday. */
  weekdays: number[];
  /** Avoid days when Jupiter or Venus is combust (Guru / Shukra moudyami). */
  avoidCombustion: boolean;
}

const nak = (...names: string[]) => names.map((n) => NAKSHATRAS.indexOf(n as (typeof NAKSHATRAS)[number]));

const INAUSPICIOUS_YOGAS = new Set(
  ["Vishkambha", "Atiganda", "Shula", "Ganda", "Vyaghata", "Vajra", "Vyatipata", "Parigha", "Vaidhriti"].map((y) =>
    YOGAS.indexOf(y as (typeof YOGAS)[number]),
  ),
);

export const MUHURTHAS: MuhurthaRules[] = [
  {
    id: "gruhapravesam",
    title: "Gruhapravesam (house warming)",
    description:
      "Entering a new home. Traditionally done in Vaishakha, Jyeshtha, Magha or Phalguna, on a fixed or gentle nakshatra, avoiding Rikta tithis, Tuesdays and Sundays, and times when Guru or Shukra is combust.",
    months: [1, 2, 10, 11], // Vaishakha, Jyeshtha, Magha, Phalguna
    tithis: [2, 3, 5, 7, 10, 11, 12, 13],
    krishnaPaksha: true,
    nakshatras: nak(
      "Rohini", "Mrigashira", "Uttara Phalguni", "Chitra", "Anuradha", "Uttara Ashadha", "Uttara Bhadrapada", "Revati",
    ),
    weekdays: [1, 3, 4, 5, 6], // Mon, Wed, Thu, Fri, Sat
    avoidCombustion: true,
  },
];

/** Planet is combust when this close to the Sun (degrees). */
const COMBUSTION_ORB = { Jupiter: 11, Venus: 10 } as const;

export function combustPlanets(d: Date): string[] {
  const sun = tropicalLongitude("Sun", d);
  return (Object.keys(COMBUSTION_ORB) as (keyof typeof COMBUSTION_ORB)[]).filter((p) => {
    const sep = Math.abs(norm360(tropicalLongitude(p, d) - sun + 180) - 180);
    return sep < COMBUSTION_ORB[p];
  });
}

/** Limb values at a moment. */
export function limbsAt(d: Date) {
  const t = Math.floor(tithiAngle(d) / 12); // 0..29
  return {
    tithi: t,
    tithiInPaksha: (t % 15) + 1,
    krishna: t >= 15,
    nakshatra: Math.floor(nakshatraAngle(d) / NAKSHATRA_SPAN) % 27,
    yoga: Math.floor(yogaAngle(d) / NAKSHATRA_SPAN) % 27,
    karana: Math.floor(tithiAngle(d) / 6) % 60,
  };
}

export interface MuhurthaWindow extends TimeRange {
  tithi: string;
  paksha: "Shukla" | "Krishna";
  nakshatra: string;
  yoga: string;
}

export interface MuhurthaDay {
  date: string;
  vara: string;
  month: string;
  windows: MuhurthaWindow[];
}

export interface MonthResult {
  days: MuhurthaDay[];
  /** Why the month as a whole has nothing, if so. */
  note?: string;
}

const MIN_WINDOW_MS = 48 * 60 * 1000; // one muhurta

function momentOk(rules: MuhurthaRules, d: Date) {
  const l = limbsAt(d);
  return (
    rules.tithis.includes(l.tithiInPaksha) &&
    (rules.krishnaPaksha || !l.krishna) &&
    l.tithi !== 29 && // never Amavasya
    rules.nakshatras.includes(l.nakshatra) &&
    !INAUSPICIOUS_YOGAS.has(l.yoga) &&
    karanaName(l.karana) !== "Vishti"
  );
}

/** Good windows during daytime, avoiding Rahu Kalam, Yamagandam and Gulika. */
export function dayWindows(rules: MuhurthaRules, p: Panchanga): MuhurthaWindow[] {
  const start = p.sunrise.getTime();
  const end = p.sunset.getTime();
  const cuts = new Set<number>([start, end]);
  for (const list of [p.tithi, p.nakshatra, p.yoga, p.karana]) {
    for (const s of list) if (s.end && s.end.getTime() > start && s.end.getTime() < end) cuts.add(s.end.getTime());
  }
  const bad = [p.rahuKalam, p.yamagandam, p.gulikaKalam];
  for (const k of bad) {
    cuts.add(k.start.getTime());
    cuts.add(k.end.getTime());
  }
  const times = [...cuts].filter((t) => t >= start && t <= end).sort((a, b) => a - b);

  const windows: MuhurthaWindow[] = [];
  for (let i = 0; i < times.length - 1; i++) {
    const a = times[i];
    const b = times[i + 1];
    const mid = new Date((a + b) / 2);
    const inBad = bad.some((k) => mid >= k.start && mid < k.end);
    if (inBad || !momentOk(rules, mid)) continue;
    const l = limbsAt(mid);
    const last = windows.at(-1);
    if (last && last.end.getTime() === a && last.nakshatra === NAKSHATRAS[l.nakshatra] && last.tithi === tithiName(l.tithi)) {
      last.end = new Date(b);
    } else {
      windows.push({
        start: new Date(a),
        end: new Date(b),
        tithi: tithiName(l.tithi),
        paksha: l.krishna ? "Krishna" : "Shukla",
        nakshatra: NAKSHATRAS[l.nakshatra],
        yoga: YOGAS[l.yoga],
      });
    }
  }
  return windows.filter((w) => w.end.getTime() - w.start.getTime() >= MIN_WINDOW_MS);
}

function daysInMonth(ym: string): string[] {
  const [y, m] = ym.split("-").map(Number);
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: n }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`);
}

/** All days in a Gregorian month (YYYY-MM) with at least one good window. */
export function findMuhurthas(rules: MuhurthaRules, ym: string, place: Place): MonthResult {
  const days: MuhurthaDay[] = [];
  const reasons = new Set<string>();
  for (const date of daysInMonth(ym)) {
    const [y, m, d] = date.split("-").map(Number);
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (!rules.weekdays.includes(weekday)) continue;

    // Cheap month and combustion checks at local noon (UTC approx) before the full Panchangam.
    const noon = new Date(Date.UTC(y, m - 1, d, 12) - (place.longitude / 15) * 3600000);
    const month = lunarMonth(noon);
    if (month.adhika) {
      reasons.add("Adhika masa");
      continue;
    }
    if (!rules.months.includes(month.index)) {
      reasons.add(`${LUNAR_MONTHS[month.index]} masa`);
      continue;
    }
    if (rules.avoidCombustion) {
      const combust = combustPlanets(noon);
      if (combust.length) {
        reasons.add(combust.map((c) => (c === "Jupiter" ? "Guru" : "Shukra") + " moudyami").join(", "));
        continue;
      }
    }

    const p = computePanchanga(date, place);
    const windows = dayWindows(rules, p);
    if (windows.length) days.push({ date, vara: VARAS[weekday], month: LUNAR_MONTHS[month.index], windows });
  }
  return {
    days,
    note: days.length === 0 && reasons.size ? `Not favourable this month: ${[...reasons].join("; ")}.` : undefined,
  };
}

// Exposed for tests.
export const _internal = { INAUSPICIOUS_YOGAS, momentOk, MakeTime, lahiriAyanamsa };
