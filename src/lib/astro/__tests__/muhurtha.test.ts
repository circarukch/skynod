import { describe, expect, it } from "vitest";
import { MUHURTHAS, combustPlanets, findMuhurthas, limbsAt } from "../muhurtha";
import { NAKSHATRAS } from "../constants";

const hyderabad = { name: "Hyderabad", latitude: 17.385, longitude: 78.4867, timezone: "Asia/Kolkata" };
const gruha = MUHURTHAS.find((m) => m.id === "gruhapravesam")!;

describe("gruhapravesam muhurthams", () => {
  const feb = findMuhurthas(gruha, "2026-02", hyderabad);

  it("finds days in Phalguna 2026 and every window follows the rules", () => {
    expect(feb.days.length).toBeGreaterThan(0);
    for (const day of feb.days) {
      const [y, m, d] = day.date.split("-").map(Number);
      expect([0, 2]).not.toContain(new Date(Date.UTC(y, m - 1, d)).getUTCDay());
      expect(["Vaishakha", "Jyeshtha", "Magha", "Phalguna"]).toContain(day.month);
      for (const w of day.windows) {
        expect(w.end.getTime() - w.start.getTime()).toBeGreaterThanOrEqual(48 * 60 * 1000);
        const mid = new Date((w.start.getTime() + w.end.getTime()) / 2);
        const l = limbsAt(mid);
        expect(gruha.nakshatras).toContain(l.nakshatra);
        expect(gruha.tithis).toContain(l.tithiInPaksha);
        expect(w.nakshatra).toBe(NAKSHATRAS[l.nakshatra]);
      }
    }
  });

  it("gives none in Kartika/Margashira (December 2026) and says why", () => {
    const dec = findMuhurthas(gruha, "2026-12", hyderabad);
    expect(dec.days).toEqual([]);
    expect(dec.note).toMatch(/Margashira/);
  });
});

describe("combustion", () => {
  it("flags Jupiter near its conjunction with the Sun", () => {
    // Jupiter-Sun conjunction: 2025-06-24
    expect(combustPlanets(new Date("2025-06-24T12:00:00Z"))).toContain("Jupiter");
    expect(combustPlanets(new Date("2025-10-01T12:00:00Z"))).not.toContain("Jupiter");
  });
});
