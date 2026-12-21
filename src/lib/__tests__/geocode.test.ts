import { describe, expect, it } from "vitest";
import { parseGeocodeResponse } from "../geocode";

describe("parseGeocodeResponse", () => {
  it("maps results and skips entries without a time zone", () => {
    const out = parseGeocodeResponse({
      results: [
        { name: "Hyderabad", admin1: "Telangana", country: "India", latitude: 17.38, longitude: 78.46, timezone: "Asia/Kolkata" },
        { name: "Nowhere", latitude: 1, longitude: 2 },
        { name: "Singapore", admin1: "Singapore", country: "Singapore", latitude: 1.29, longitude: 103.85, timezone: "Asia/Singapore" },
      ],
    });
    expect(out.map((p) => p.name)).toEqual(["Hyderabad, Telangana, India", "Singapore, Singapore"]);
    expect(out[0].timezone).toBe("Asia/Kolkata");
  });

  it("handles empty responses", () => {
    expect(parseGeocodeResponse({})).toEqual([]);
    expect(parseGeocodeResponse(null)).toEqual([]);
  });
});
