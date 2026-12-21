import { GRAHAS, RASHIS, SIGNS, type GrahaId } from "./constants";
import { MakeTime, lahiriAyanamsa, norm360, tropicalLongitude } from "./ephemeris";
import { zonedTimeToUtc } from "./time";

/** Houses (counted from the natal Moon sign) where each transiting planet gives good results (Gochara). */
export const GOOD_HOUSES: Record<GrahaId, number[]> = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
};

const WEIGHT: Record<GrahaId, number> = {
  Moon: 3, Sun: 1, Mars: 1, Mercury: 1, Jupiter: 2, Venus: 1, Saturn: 2, Rahu: 0.5, Ketu: 0.5,
};

export const HOUSE_AREAS = [
  "yourself, health and confidence",
  "family, money and speech",
  "courage, siblings and short journeys",
  "home, mother, property and comforts",
  "children, studies and creativity",
  "work, routines, health and competition",
  "partnerships, marriage and business deals",
  "sudden changes, secrets and research",
  "luck, elders, faith and long journeys",
  "career, status and recognition",
  "gains, friends and fulfilled wishes",
  "expenses, rest, sleep and distant places",
];

/** The day's mood from the Moon's transit house. */
const MOON_DAY = [
  "The Moon in your own sign lifts your mood and visibility. A good day to start something personal and to look after yourself.",
  "Attention turns to money and family. Speak gently at home, and review spending before you commit.",
  "Energy and initiative are high. Calls, short trips and conversations with siblings go well. Take the first step.",
  "You may feel more sensitive than usual. Time at home and with your mother brings comfort; avoid big decisions on property today.",
  "Ideas flow and creative work is favoured, but stay patient with children and avoid speculation.",
  "A practical, productive day. You can get ahead of competitors and clear pending work. Good for health routines.",
  "Partnerships take centre stage. Meetings, negotiations and time with your spouse are well supported.",
  "Chandrashtamam: the Moon is in the 8th from your sign. Keep a low profile, double-check details and postpone important beginnings.",
  "Luck is with you through guidance from elders and teachers. A good day for prayer, learning and planning travel.",
  "Work and reputation are in focus. Effort is noticed; present your ideas to seniors.",
  "One of the best days of the month for gains. Friends help, and wishes move closer to fulfilment.",
  "Energy is lower and expenses may rise. Rest, finish old tasks and avoid lending money.",
];

export interface Transit {
  id: GrahaId;
  sign: number;
}

export interface RashiForecast {
  sign: number;
  rashi: string;
  english: string;
  /** 1..5 */
  rating: number;
  moonHouse: number;
  summary: string;
  highlights: string[];
  cautions: string[];
}

/** Sidereal signs of the nine grahas at local noon on a date. */
export function transitsOn(date: string, timeZone: string): Transit[] {
  const when = zonedTimeToUtc(date, "12:00", timeZone);
  const aya = lahiriAyanamsa(MakeTime(when));
  return GRAHAS.map(({ id }) => ({ id, sign: Math.floor(norm360(tropicalLongitude(id, when) - aya) / 30) }));
}

const houseFrom = (sign: number, from: number) => ((sign - from + 12) % 12) + 1;

export function forecastFor(moonSign: number, transits: Transit[]): RashiForecast {
  let score = 0;
  let total = 0;
  const highlights: string[] = [];
  const cautions: string[] = [];
  let moonHouse = 1;

  for (const t of transits) {
    const h = houseFrom(t.sign, moonSign);
    const good = GOOD_HOUSES[t.id].includes(h);
    score += good ? WEIGHT[t.id] : 0;
    total += WEIGHT[t.id];
    if (t.id === "Moon") moonHouse = h;
    if (t.id === "Jupiter" && good) highlights.push(`Jupiter in your ${ordinal(h)} house supports ${HOUSE_AREAS[h - 1]}.`);
    if (t.id === "Saturn" && good) highlights.push(`Saturn in your ${ordinal(h)} house rewards steady effort in ${HOUSE_AREAS[h - 1]}.`);
    if (t.id === "Sun" && good) highlights.push(`The Sun in your ${ordinal(h)} house brings success in ${HOUSE_AREAS[h - 1]}.`);
    if (t.id === "Mars" && good) highlights.push(`Mars in your ${ordinal(h)} house gives drive to win in ${HOUSE_AREAS[h - 1]}.`);
    if (t.id === "Venus" && good && h !== 12) highlights.push(`Venus brings ease to ${HOUSE_AREAS[h - 1]}.`);
    if (t.id === "Mars" && [8, 12].includes(h)) cautions.push("Mars asks you to avoid arguments and risky driving.");
    if (t.id === "Rahu" && [1, 8].includes(h)) cautions.push("Rahu here can bring confusion; check facts before acting.");
  }

  const saturn = transits.find((t) => t.id === "Saturn")!;
  const sh = houseFrom(saturn.sign, moonSign);
  if ([12, 1, 2].includes(sh)) {
    const phase = sh === 12 ? "first" : sh === 1 ? "second (peak)" : "last";
    cautions.push(`You are in the ${phase} phase of Sade Sati. Patience and discipline pay off.`);
  } else if (sh === 8) cautions.push("Ashtama Shani: Saturn in the 8th asks for caution with health and finances.");
  else if (sh === 4) cautions.push("Ardhashtama Shani: Saturn in the 4th may bring pressure at home; stay calm.");

  const ratio = score / total;
  const rating = Math.max(1, Math.min(5, Math.round(ratio * 5 + (moonHouse === 8 ? -1 : 0) + 0.3)));

  return {
    sign: moonSign,
    rashi: RASHIS[moonSign],
    english: SIGNS[moonSign],
    rating,
    moonHouse,
    summary: MOON_DAY[moonHouse - 1],
    highlights: highlights.slice(0, 2),
    cautions,
  };
}

export function dailyHoroscope(date: string, timeZone = "Asia/Kolkata"): RashiForecast[] {
  const transits = transitsOn(date, timeZone);
  return Array.from({ length: 12 }, (_, s) => forecastFor(s, transits));
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
