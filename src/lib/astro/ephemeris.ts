import {
  Body,
  Ecliptic,
  EclipticGeoMoon,
  GeoVector,
  MakeTime,
  SiderealTime,
  e_tilt,
  type AstroTime,
} from "astronomy-engine";
import type { GrahaId } from "./constants";

export const norm360 = (x: number) => ((x % 360) + 360) % 360;
const DEG = Math.PI / 180;

/** Julian centuries of TT since J2000. */
const centuries = (t: AstroTime) => t.tt / 36525;

/**
 * Lahiri (Chitrapaksha) ayanamsa in degrees, true (includes nutation in longitude),
 * matching the usual definition: 23.245524743° at JD 2435553.5 (TT),
 * carried forward with the IAU 2006 general precession in longitude.
 */
export function lahiriAyanamsa(t: AstroTime): number {
  return lahiriAyanamsaMean(t) + e_tilt(t).dpsi / 3600;
}

/** Mean Lahiri ayanamsa (without nutation): the value usually quoted in almanacs. */
export function lahiriAyanamsaMean(t: AstroTime): number {
  const T0 = (2435553.5 - 2451545.0) / 36525;
  const precession = (T: number) => (5028.796195 * T + 1.1054348 * T * T) / 3600;
  return 23.245524743 + precession(centuries(t)) - precession(T0);
}

/** Mean longitude of the Moon's ascending node (Rahu), tropical, true equinox of date. */
export function meanRahu(t: AstroTime): number {
  const T = centuries(t);
  const omega = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441 - (T * T * T * T) / 60616000;
  return norm360(omega + e_tilt(t).dpsi / 3600);
}

const BODIES: Partial<Record<GrahaId, Body>> = {
  Sun: Body.Sun,
  Mercury: Body.Mercury,
  Venus: Body.Venus,
  Mars: Body.Mars,
  Jupiter: Body.Jupiter,
  Saturn: Body.Saturn,
};

/** Apparent geocentric tropical longitude (true ecliptic and equinox of date), degrees. */
export function tropicalLongitude(id: GrahaId, date: Date): number {
  const t = MakeTime(date);
  if (id === "Moon") return norm360(EclipticGeoMoon(t).lon);
  if (id === "Rahu") return meanRahu(t);
  if (id === "Ketu") return norm360(meanRahu(t) + 180);
  return norm360(Ecliptic(GeoVector(BODIES[id]!, t, true)).elon);
}

/** Tropical ascendant for a place (latitude, east longitude in degrees). */
export function tropicalAscendant(date: Date, lat: number, lon: number): number {
  const t = MakeTime(date);
  const eps = e_tilt(t).tobl * DEG;
  const ramc = norm360(SiderealTime(t) * 15 + lon) * DEG;
  const phi = lat * DEG;
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)));
  return norm360(asc / DEG);
}

export { MakeTime };
