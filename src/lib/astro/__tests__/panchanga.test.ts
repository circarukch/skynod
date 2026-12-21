import { describe, expect, it } from "vitest";
import { computePanchanga, karanaName, kalams, shakaYear, tithiName } from "../panchanga";

const hyderabad = { name: "Hyderabad", latitude: 17.385, longitude: 78.4867, timezone: "Asia/Kolkata" };
const ist = (d: Date | null) =>
  d?.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

describe("names", () => {
  it("tithi names", () => {
    expect(tithiName(0)).toBe("Pratipada");
    expect(tithiName(14)).toBe("Purnima");
    expect(tithiName(15)).toBe("Pratipada");
    expect(tithiName(29)).toBe("Amavasya");
  });
  it("karana names", () => {
    expect(karanaName(0)).toBe("Kimstughna");
    expect(karanaName(1)).toBe("Bava");
    expect(karanaName(7)).toBe("Vishti");
    expect(karanaName(8)).toBe("Bava");
    expect(karanaName(56)).toBe("Vishti");
    expect(karanaName(57)).toBe("Shakuni");
    expect(karanaName(59)).toBe("Naga");
  });
  it("samvatsara changes at Ugadi", () => {
    expect(shakaYear(2025, 3, 11).samvatsara).toBe("Krodhi"); // Phalguna, before Ugadi 2025
    expect(shakaYear(2025, 3, 0).samvatsara).toBe("Vishvavasu"); // Chaitra 2025
    expect(shakaYear(2026, 1, 9).samvatsara).toBe("Vishvavasu");
    expect(shakaYear(2026, 12, 8).samvatsara).toBe("Parabhava");
  });
});

describe("kalams", () => {
  const rise = new Date("2024-08-26T00:31:00Z");
  const set = new Date("2024-08-26T13:04:00Z");
  it("splits the day into eighths by weekday", () => {
    const k = kalams(rise, set, 1); // Monday: Rahu 2nd, Yama 4th, Gulika 6th part
    const eighth = (set.getTime() - rise.getTime()) / 8;
    expect(k.rahuKalam.start.getTime()).toBe(rise.getTime() + eighth);
    expect(k.yamagandam.start.getTime()).toBe(rise.getTime() + 3 * eighth);
    expect(k.gulikaKalam.start.getTime()).toBe(rise.getTime() + 5 * eighth);
    expect(k.abhijit.start.getTime()).toBeCloseTo(rise.getTime() + (7 * (set.getTime() - rise.getTime())) / 15, -1);
  });
});

// Well-known festival days, Hyderabad.
describe("computePanchanga", () => {
  it("Ugadi 2025: Chaitra Shukla Pratipada, Vishvavasu", () => {
    const p = computePanchanga("2025-03-30", hyderabad);
    expect(p.tithi[0].name).toBe("Pratipada");
    expect(p.paksha).toBe("Shukla");
    expect(p.month).toEqual({ name: "Chaitra", adhika: false });
    expect(p.samvatsara).toBe("Vishvavasu");
    expect(p.vara).toMatch(/Sunday/);
    expect(ist(p.sunrise)).toBe("06:12");
  });

  it("Deepavali 2024: Ashvayuja Amavasya", () => {
    const p = computePanchanga("2024-11-01", hyderabad);
    expect(p.tithi[0].name).toBe("Amavasya");
    expect(p.paksha).toBe("Krishna");
    expect(p.month.name).toBe("Ashvayuja");
  });

  it("Krishna Janmashtami 2024: Krishna Ashtami, then Rohini nakshatra", () => {
    const p = computePanchanga("2024-08-26", hyderabad);
    expect(p.tithi[0].name).toBe("Ashtami");
    expect(p.paksha).toBe("Krishna");
    expect(p.nakshatra.map((n) => n.name)).toEqual(["Krittika", "Rohini"]);
    expect(ist(p.rahuKalam.start)).toBe("07:35");
  });

  it("Vijayadashami 2025: Shukla Dashami", () => {
    const p = computePanchanga("2025-10-02", hyderabad);
    expect(p.tithi[0].name).toBe("Dashami");
    expect(p.paksha).toBe("Shukla");
  });

  it("orders limb spans in time and ends the last one after the next sunrise", () => {
    const p = computePanchanga("2026-12-21", hyderabad);
    for (const list of [p.tithi, p.nakshatra, p.yoga, p.karana]) {
      expect(list.at(-1)!.end).toBeNull();
      for (const s of list.slice(0, -1)) {
        expect(s.end!.getTime()).toBeGreaterThan(p.sunrise.getTime());
        expect(s.end!.getTime()).toBeLessThan(p.nextSunrise.getTime());
      }
    }
    expect(p.sunrise < p.sunset && p.sunset < p.nextSunrise).toBe(true);
  });
});
