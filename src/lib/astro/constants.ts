export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

/** Sanskrit (Rashi) names, in the same order as SIGNS. */
export const RASHIS = [
  "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
  "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena",
] as const;

export const SIGN_SHORT = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"] as const;

export type GrahaId = "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn" | "Rahu" | "Ketu";

export const GRAHAS: { id: GrahaId; short: string; sanskrit: string }[] = [
  { id: "Sun", short: "Su", sanskrit: "Surya" },
  { id: "Moon", short: "Mo", sanskrit: "Chandra" },
  { id: "Mars", short: "Ma", sanskrit: "Mangal" },
  { id: "Mercury", short: "Me", sanskrit: "Budha" },
  { id: "Jupiter", short: "Ju", sanskrit: "Guru" },
  { id: "Venus", short: "Ve", sanskrit: "Shukra" },
  { id: "Saturn", short: "Sa", sanskrit: "Shani" },
  { id: "Rahu", short: "Ra", sanskrit: "Rahu" },
  { id: "Ketu", short: "Ke", sanskrit: "Ketu" },
];

/** Lord of each sign, Aries..Pisces. */
export const SIGN_LORDS: GrahaId[] = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
];

export const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu",
  "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta",
  "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha",
  "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada",
  "Uttara Bhadrapada", "Revati",
] as const;

/** Vimshottari dasha order, starting from the lord of Ashwini. */
export const DASHA_ORDER: GrahaId[] = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];

export const DASHA_YEARS: Record<GrahaId, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};

export const NAKSHATRA_SPAN = 360 / 27;
export const PADA_SPAN = NAKSHATRA_SPAN / 4;
