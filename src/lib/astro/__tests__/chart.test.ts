import { describe, expect, it } from "vitest";
import refJson from "./swisseph-reference.json";
import { computeKundali, currentDasha, formatDegrees, nakshatraOf, vimshottari } from "../chart";
import { tzOffsetMinutes, zonedTimeToUtc } from "../time";
import type { BirthDetails } from "../../birth-details";

type Ref = { utc: string; asc: number; planets: Record<string, [number, boolean]> };
const ref = refJson as unknown as Ref[];

const hyderabad: BirthDetails = {
  name: "Test",
  date: "1990-08-15",
  time: "06:30",
  timeUnknown: false,
  place: { name: "Hyderabad", latitude: 17.385, longitude: 78.4867, timezone: "Asia/Kolkata" },
  chartStyle: "south",
};

describe("time zones", () => {
  it("converts Indian local time to UTC", () => {
    expect(zonedTimeToUtc("1990-08-15", "06:30", "Asia/Kolkata").toISOString()).toBe("1990-08-15T01:00:00.000Z");
  });
  it("uses historical offsets (India war time, 1943)", () => {
    expect(tzOffsetMinutes(Date.UTC(1943, 5, 1), "Asia/Kolkata")).toBe(390);
  });
  it("handles daylight saving time", () => {
    expect(zonedTimeToUtc("2024-07-01", "12:00", "America/New_York").toISOString()).toBe("2024-07-01T16:00:00.000Z");
    expect(zonedTimeToUtc("2024-01-01", "12:00", "America/New_York").toISOString()).toBe("2024-01-01T17:00:00.000Z");
  });
});

describe("nakshatra", () => {
  it("maps longitudes to nakshatra and pada", () => {
    expect(nakshatraOf(0)).toMatchObject({ name: "Ashwini", pada: 1, lord: "Ketu" });
    expect(nakshatraOf(13.34)).toMatchObject({ name: "Bharani", pada: 1, lord: "Venus" });
    expect(nakshatraOf(46.55)).toMatchObject({ name: "Rohini", pada: 2, lord: "Moon" });
    expect(nakshatraOf(359.99)).toMatchObject({ name: "Revati", pada: 4, lord: "Mercury" });
  });
});

describe("vimshottari dasha", () => {
  it("starts with the Moon's nakshatra lord and balances the first period", () => {
    // Moon at 46.55° = Rohini (Moon lord), 49.1% through it.
    const birth = new Date("1990-08-15T01:00:00Z");
    const d = vimshottari(46.552863, birth);
    expect(d.map((p) => p.lord)).toEqual(["Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury", "Ketu", "Venus", "Sun"]);
    const balanceYears = (d[0].end.getTime() - birth.getTime()) / (365.25 * 86400000);
    expect(balanceYears).toBeCloseTo(10 * (1 - (46.552863 - 40) / (360 / 27)), 3);
    const total = (d[8].end.getTime() - d[0].start.getTime()) / (365.25 * 86400000);
    expect(total).toBeCloseTo(120, 6);
    // Sub-periods tile the main period exactly.
    for (const m of d) {
      expect(m.sub![0].start.getTime()).toBe(m.start.getTime());
      expect(Math.abs(m.sub![8].end.getTime() - m.end.getTime())).toBeLessThan(5);
      expect(m.sub![0].lord).toBe(m.lord);
    }
  });

  it("finds the running period", () => {
    const d = vimshottari(46.552863, new Date("1990-08-15T01:00:00Z"));
    const { maha, antar } = currentDasha(d, new Date("2026-12-21T00:00:00Z"));
    expect(maha?.lord).toBe("Jupiter"); // Moon 5.1y, Mars 7y, Rahu 18y -> Jupiter from late 2020
    expect(antar).toBeDefined();
  });
});

describe("computeKundali", () => {
  const k = computeKundali(hyderabad);
  const r = ref[0];

  it("places the Lagna, planets and houses", () => {
    expect(k.utc.toISOString()).toBe(r.utc.replace("Z", ".000Z"));
    expect(k.lagna!.sign).toBe(Math.floor(r.asc / 30));
    expect(k.grahas).toHaveLength(9);
    for (const g of k.grahas) {
      if (g.id === "Ketu") continue;
      expect(g.sign).toBe(Math.floor(r.planets[g.id][0] / 30));
      expect(g.house).toBe(((g.sign - k.lagna!.sign + 12) % 12) + 1);
    }
    const rahu = k.grahas.find((g) => g.id === "Rahu")!;
    const ketu = k.grahas.find((g) => g.id === "Ketu")!;
    expect((ketu.sign - rahu.sign + 12) % 12).toBe(6);
  });

  it("flags retrograde planets", () => {
    for (const g of k.grahas) {
      if (g.id === "Ketu") continue;
      expect(g.retrograde).toBe(r.planets[g.id][1]);
    }
  });

  it("uses the Moon sign as house 1 when the birth time is unknown", () => {
    const u = computeKundali({ ...hyderabad, time: "", timeUnknown: true });
    expect(u.lagna).toBeNull();
    expect(u.grahas.find((g) => g.id === "Moon")!.house).toBe(1);
  });
});

it("formats degrees", () => {
  expect(formatDegrees(16.5)).toBe("16°30′00″");
  expect(formatDegrees(29.99999)).toBe("29°59′59″");
});

it("keeps seconds when converting birth time to UTC", () => {
  expect(zonedTimeToUtc("1984-06-23", "12:55:30", "Asia/Kolkata").toISOString()).toBe("1984-06-23T07:25:30.000Z");
});
