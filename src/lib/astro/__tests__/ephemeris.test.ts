import { describe, expect, it } from "vitest";
import ref from "./swisseph-reference.json";
import type { GrahaId } from "../constants";
import {
  MakeTime,
  lahiriAyanamsa,
  lahiriAyanamsaMean,
  norm360,
  tropicalAscendant,
  tropicalLongitude,
} from "../ephemeris";

// Reference values generated once with Swiss Ephemeris (Moshier mode, Lahiri sidereal).
// Test-only oracle: Swiss Ephemeris is not shipped with the app.
const arcDiff = (a: number, b: number) => Math.abs(norm360(a - b + 180) - 180);
const TOLERANCE_DEG = 1 / 60; // 1 arcminute

describe.each(ref)("$name", (r) => {
  const date = new Date(r.utc);
  const t = MakeTime(date);
  const aya = lahiriAyanamsa(t);

  it("mean Lahiri ayanamsa matches within 1 arcsecond", () => {
    expect(Math.abs(lahiriAyanamsaMean(t) - r.ayanamsa) * 3600).toBeLessThan(1);
  });

  it.each(Object.entries(r.planets))("%s sidereal longitude", (name, [lon]) => {
    const mine = norm360(tropicalLongitude(name as GrahaId, date) - aya);
    expect(arcDiff(mine, lon as number)).toBeLessThan(TOLERANCE_DEG);
  });

  it("ascendant", () => {
    const asc = norm360(tropicalAscendant(date, r.lat, r.lon) - aya);
    expect(arcDiff(asc, r.asc)).toBeLessThan(TOLERANCE_DEG);
  });
});
