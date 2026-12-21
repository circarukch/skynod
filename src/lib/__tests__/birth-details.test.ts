import { describe, expect, it } from "vitest";
import {
  fromSearchParams,
  toSearchParams,
  validateBirthDetails,
  type BirthDetails,
} from "../birth-details";

const today = new Date(2026, 11, 21);

const valid: BirthDetails = {
  name: "Ravi Kumar",
  date: "1990-08-15",
  time: "06:30",
  timeUnknown: false,
  place: { name: "Hyderabad, Telangana, India", latitude: 17.385, longitude: 78.4867, timezone: "Asia/Kolkata" },
  chartStyle: "south",
};

describe("validateBirthDetails", () => {
  it("accepts complete details", () => {
    expect(validateBirthDetails(valid, today)).toEqual({});
  });

  it("requires a name", () => {
    expect(validateBirthDetails({ ...valid, name: " " }, today).name).toBeDefined();
  });

  it("rejects impossible, future and too-old dates", () => {
    expect(validateBirthDetails({ ...valid, date: "2023-02-30" }, today).date).toMatch(/exist/);
    expect(validateBirthDetails({ ...valid, date: "2026-12-22" }, today).date).toMatch(/future/);
    expect(validateBirthDetails({ ...valid, date: "1899-12-31" }, today).date).toMatch(/after/);
    expect(validateBirthDetails({ ...valid, date: "2026-12-21" }, today).date).toBeUndefined();
  });

  it("requires a time unless marked unknown", () => {
    expect(validateBirthDetails({ ...valid, time: "" }, today).time).toBeDefined();
    expect(validateBirthDetails({ ...valid, time: "24:00" }, today).time).toBeDefined();
    expect(validateBirthDetails({ ...valid, time: "", timeUnknown: true }, today)).toEqual({});
  });

  it("requires a picked place", () => {
    expect(validateBirthDetails({ ...valid, place: undefined }, today).place).toBeDefined();
    expect(
      validateBirthDetails({ ...valid, place: { ...valid.place, timezone: "" } }, today).place,
    ).toBeDefined();
  });
});

describe("search params round trip", () => {
  it("restores the same details", () => {
    const sp = new URLSearchParams(toSearchParams(valid).toString());
    expect(fromSearchParams(sp)).toEqual({ ...valid, place: { ...valid.place, latitude: 17.385, longitude: 78.4867 } });
  });

  it("keeps unknown time", () => {
    const d = { ...valid, time: "", timeUnknown: true };
    expect(fromSearchParams(toSearchParams(d))).toEqual(d);
  });

  it("returns null for missing or bad params", () => {
    expect(fromSearchParams(new URLSearchParams(""))).toBeNull();
    const sp = toSearchParams(valid);
    sp.set("lat", "abc");
    expect(fromSearchParams(sp)).toBeNull();
  });
});

describe("birth time with seconds", () => {
  it("accepts HH:MM:SS and rejects bad seconds", () => {
    expect(validateBirthDetails({ ...valid, time: "06:30:45" }, today)).toEqual({});
    expect(validateBirthDetails({ ...valid, time: "06:30:60" }, today).time).toBeDefined();
  });
  it("round-trips seconds in the URL", () => {
    const d = { ...valid, time: "23:59:59" };
    expect(fromSearchParams(toSearchParams(d))?.time).toBe("23:59:59");
  });
});
