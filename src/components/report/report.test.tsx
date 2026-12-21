import { describe, expect, it } from "vitest";
import { renderToBuffer } from "@react-pdf/renderer";
import KundaliReport from "./KundaliReport";
import { computeKundali } from "@/lib/astro/chart";
import type { BirthDetails } from "@/lib/birth-details";

const details: BirthDetails = {
  name: "Ravi Kumar",
  date: "1990-08-15",
  time: "06:30:00",
  timeUnknown: false,
  place: { name: "Hyderabad, Telangana, India", latitude: 17.385, longitude: 78.4867, timezone: "Asia/Kolkata" },
  chartStyle: "south",
};

describe("PDF report", () => {
  it("renders a 3-page PDF for known and unknown birth time", async () => {
    for (const d of [details, { ...details, time: "", timeUnknown: true }]) {
      const buf = await renderToBuffer(
        <KundaliReport details={d} kundali={computeKundali(d)} generatedAt={new Date("2026-12-21T00:00:00Z")} />,
      );
      const head = buf.subarray(0, 5).toString();
      expect(head).toBe("%PDF-");
      expect(buf.toString("latin1").match(/\/Type \/Page\b/g)?.length).toBe(3);
    }
  }, 60000);
});
