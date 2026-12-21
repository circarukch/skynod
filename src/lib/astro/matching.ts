import type { GrahaId } from "./constants";
import { NAKSHATRAS, RASHIS, SIGN_LORDS } from "./constants";
import type { Kundali } from "./chart";

export interface KootaScore {
  id: string;
  name: string;
  max: number;
  score: number;
  boy: string;
  girl: string;
  meaning: string;
}

const VARNA_NAMES = ["Shudra", "Vaishya", "Kshatriya", "Brahmin"];
// Varna rank by sign (Aries..Pisces): water=Brahmin(3), fire=Kshatriya(2), earth=Vaishya(1), air=Shudra(0)
const VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];

const VASHYA_NAMES = ["Chatushpada", "Manava", "Jalachara", "Vanachara", "Keeta"];
/** Vashya group from sidereal Moon longitude (some signs split at 15°). */
export function vashyaOf(moonLon: number): number {
  const sign = Math.floor(moonLon / 30);
  const firstHalf = moonLon % 30 < 15;
  switch (sign) {
    case 0: case 1: return 0; // Aries, Taurus
    case 2: case 5: case 6: case 10: return 1; // Gemini, Virgo, Libra, Aquarius
    case 3: case 11: return 2; // Cancer, Pisces
    case 4: return 3; // Leo
    case 7: return 4; // Scorpio
    case 8: return firstHalf ? 1 : 0; // Sagittarius: human, then quadruped
    case 9: return firstHalf ? 0 : 2; // Capricorn: quadruped, then water
    default: return 1;
  }
}
const VASHYA_TABLE = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];

const YONI_NAMES = [
  "Horse", "Elephant", "Sheep", "Serpent", "Dog", "Cat", "Rat",
  "Cow", "Buffalo", "Tiger", "Deer", "Monkey", "Mongoose", "Lion",
];
/** Yoni of each nakshatra (index into YONI_NAMES). */
export const NAK_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
export const YONI_TABLE = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

type Relation = "friend" | "neutral" | "enemy";
const FRIENDS: Partial<Record<GrahaId, GrahaId[]>> = {
  Sun: ["Moon", "Mars", "Jupiter"],
  Moon: ["Sun", "Mercury"],
  Mars: ["Sun", "Moon", "Jupiter"],
  Mercury: ["Sun", "Venus"],
  Jupiter: ["Sun", "Moon", "Mars"],
  Venus: ["Mercury", "Saturn"],
  Saturn: ["Mercury", "Venus"],
};
const ENEMIES: Partial<Record<GrahaId, GrahaId[]>> = {
  Sun: ["Venus", "Saturn"],
  Moon: [],
  Mars: ["Mercury"],
  Mercury: ["Moon"],
  Jupiter: ["Mercury", "Venus"],
  Venus: ["Sun", "Moon"],
  Saturn: ["Sun", "Moon", "Mars"],
};
export function relation(a: GrahaId, b: GrahaId): Relation {
  if (FRIENDS[a]?.includes(b)) return "friend";
  if (ENEMIES[a]?.includes(b)) return "enemy";
  return "neutral";
}
function maitriScore(a: GrahaId, b: GrahaId): number {
  if (a === b) return 5;
  const pair = [relation(a, b), relation(b, a)].sort().join("+");
  return (
    {
      "friend+friend": 5,
      "friend+neutral": 4,
      "neutral+neutral": 3,
      "enemy+friend": 1,
      "enemy+neutral": 0.5,
      "enemy+enemy": 0,
    } as Record<string, number>
  )[pair];
}

const GANA_NAMES = ["Deva", "Manushya", "Rakshasa"];
export const NAK_GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
// rows: boy's gana, columns: girl's gana
const GANA_TABLE = [
  [6, 6, 1],
  [5, 6, 0],
  [1, 0, 6],
];

const NADI_NAMES = ["Adi", "Madhya", "Antya"];
/** Nadi follows a zig-zag of 6: Adi, Madhya, Antya, Antya, Madhya, Adi. */
export const nadiOf = (nak: number) => [0, 1, 2, 2, 1, 0][nak % 6];

export interface MatchResult {
  kootas: KootaScore[];
  total: number;
  verdict: string;
  doshas: string[];
}

export interface MoonInfo {
  /** Sidereal Moon longitude */
  longitude: number;
  sign: number;
  nakshatra: number;
}

export const moonInfo = (k: Kundali): MoonInfo => {
  const m = k.grahas.find((g) => g.id === "Moon")!;
  return { longitude: m.longitude, sign: m.sign, nakshatra: m.nakshatra.index };
};

export function ashtakoota(boy: MoonInfo, girl: MoonInfo): MatchResult {
  const kootas: KootaScore[] = [];

  kootas.push({
    id: "varna", name: "Varna", max: 1,
    score: VARNA[boy.sign] >= VARNA[girl.sign] ? 1 : 0,
    boy: VARNA_NAMES[VARNA[boy.sign]], girl: VARNA_NAMES[VARNA[girl.sign]],
    meaning: "Work attitude and ego",
  });

  const vb = vashyaOf(boy.longitude);
  const vg = vashyaOf(girl.longitude);
  kootas.push({
    id: "vashya", name: "Vashya", max: 2, score: VASHYA_TABLE[vb][vg],
    boy: VASHYA_NAMES[vb], girl: VASHYA_NAMES[vg],
    meaning: "Mutual attraction and influence",
  });

  const taraOk = (from: number, to: number) => ![3, 5, 7].includes((((to - from + 27) % 27) + 1) % 9);
  kootas.push({
    id: "tara", name: "Tara", max: 3,
    score: (taraOk(girl.nakshatra, boy.nakshatra) ? 1.5 : 0) + (taraOk(boy.nakshatra, girl.nakshatra) ? 1.5 : 0),
    boy: NAKSHATRAS[boy.nakshatra],
    girl: NAKSHATRAS[girl.nakshatra],
    meaning: "Health and well-being after marriage",
  });

  const yb = NAK_YONI[boy.nakshatra];
  const yg = NAK_YONI[girl.nakshatra];
  kootas.push({
    id: "yoni", name: "Yoni", max: 4, score: YONI_TABLE[yb][yg],
    boy: YONI_NAMES[yb], girl: YONI_NAMES[yg],
    meaning: "Physical compatibility",
  });

  const lb = SIGN_LORDS[boy.sign];
  const lg = SIGN_LORDS[girl.sign];
  kootas.push({
    id: "maitri", name: "Graha Maitri", max: 5, score: maitriScore(lb, lg),
    boy: lb, girl: lg,
    meaning: "Mental compatibility and friendship",
  });

  const gb = NAK_GANA[boy.nakshatra];
  const gg = NAK_GANA[girl.nakshatra];
  kootas.push({
    id: "gana", name: "Gana", max: 6, score: GANA_TABLE[gb][gg],
    boy: GANA_NAMES[gb], girl: GANA_NAMES[gg],
    meaning: "Temperament",
  });

  const dist = ((boy.sign - girl.sign + 12) % 12) + 1; // boy's sign counted from girl's
  const badBhakoot = [2, 12, 5, 9, 6, 8].includes(dist);
  kootas.push({
    id: "bhakoot", name: "Bhakoot", max: 7, score: badBhakoot ? 0 : 7,
    boy: RASHIS[boy.sign], girl: RASHIS[girl.sign],
    meaning: "Family welfare, finances and children",
  });

  const nb = nadiOf(boy.nakshatra);
  const ng = nadiOf(girl.nakshatra);
  kootas.push({
    id: "nadi", name: "Nadi", max: 8, score: nb === ng ? 0 : 8,
    boy: NADI_NAMES[nb], girl: NADI_NAMES[ng],
    meaning: "Health and progeny",
  });

  const total = kootas.reduce((s, k) => s + k.score, 0);
  const verdict =
    total < 18 ? "Not recommended" : total <= 24 ? "Average match" : total <= 32 ? "Good match" : "Excellent match";
  const doshas: string[] = [];
  if (nb === ng) doshas.push("Nadi dosha (same Nadi)");
  if (badBhakoot) doshas.push(`Bhakoot dosha (${Math.min(dist, 14 - dist)}/${Math.max(dist, 14 - dist)} placement)`);
  if (GANA_TABLE[gb][gg] <= 1) doshas.push("Gana dosha");
  return { kootas, total, verdict, doshas };
}

export interface ManglikResult {
  fromLagna: boolean | null;
  fromMoon: boolean;
  marsHouseFromLagna: number | null;
  marsHouseFromMoon: number;
}

const MANGLIK_HOUSES = [1, 2, 4, 7, 8, 12];

export function manglik(k: Kundali): ManglikResult {
  const mars = k.grahas.find((g) => g.id === "Mars")!;
  const moon = k.grahas.find((g) => g.id === "Moon")!;
  const fromMoon = ((mars.sign - moon.sign + 12) % 12) + 1;
  const fromLagna = k.lagna ? ((mars.sign - k.lagna.sign + 12) % 12) + 1 : null;
  return {
    fromLagna: fromLagna === null ? null : MANGLIK_HOUSES.includes(fromLagna),
    fromMoon: MANGLIK_HOUSES.includes(fromMoon),
    marsHouseFromLagna: fromLagna,
    marsHouseFromMoon: fromMoon,
  };
}
