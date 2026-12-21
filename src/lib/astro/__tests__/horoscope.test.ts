import { describe, expect, it } from "vitest";
import { dailyHoroscope, forecastFor, transitsOn, type Transit } from "../horoscope";
import { GRAHAS } from "../constants";

const all = (sign: number): Transit[] => GRAHAS.map(({ id }) => ({ id, sign }));

describe("daily horoscope", () => {
  it("covers all 12 rashis with ratings 1..5", () => {
    const h = dailyHoroscope("2026-12-21");
    expect(h).toHaveLength(12);
    for (const f of h) {
      expect(f.rating).toBeGreaterThanOrEqual(1);
      expect(f.rating).toBeLessThanOrEqual(5);
      expect(f.summary.length).toBeGreaterThan(20);
    }
    // The Moon's transit house steps through 1..12 across the rashis.
    expect(new Set(h.map((f) => f.moonHouse)).size).toBe(12);
  });

  it("flags Chandrashtamam when the Moon is 8th", () => {
    const t = all(0).map((x) => (x.id === "Moon" ? { ...x, sign: 7 } : x));
    expect(forecastFor(0, t).summary).toMatch(/Chandrashtamam/);
  });

  it("detects Sade Sati phases", () => {
    const withSaturn = (s: number) => all(5).map((x) => (x.id === "Saturn" ? { ...x, sign: s } : x));
    expect(forecastFor(0, withSaturn(11)).cautions.join()).toMatch(/first phase of Sade Sati/);
    expect(forecastFor(0, withSaturn(0)).cautions.join()).toMatch(/second/);
    expect(forecastFor(0, withSaturn(1)).cautions.join()).toMatch(/last/);
    expect(forecastFor(0, withSaturn(7)).cautions.join()).toMatch(/Ashtama Shani/);
  });

  it("transits Rahu and Ketu opposite each other", () => {
    const t = transitsOn("2026-12-21", "Asia/Kolkata");
    const r = t.find((x) => x.id === "Rahu")!.sign;
    const k = t.find((x) => x.id === "Ketu")!.sign;
    expect((k - r + 12) % 12).toBe(6);
  });
});
