import { describe, expect, it } from "vitest";
import { NAKSHATRAS, NAKSHATRA_SPAN } from "../constants";
import { NAK_GANA, NAK_YONI, YONI_TABLE, ashtakoota, nadiOf, relation, vashyaOf, type MoonInfo } from "../matching";

const moonAt = (nakshatra: number, offset = 0.5): MoonInfo => {
  const longitude = nakshatra * NAKSHATRA_SPAN + offset * NAKSHATRA_SPAN;
  return { longitude, sign: Math.floor(longitude / 30), nakshatra };
};
const score = (r: ReturnType<typeof ashtakoota>, id: string) => r.kootas.find((k) => k.id === id)!.score;

describe("tables", () => {
  it("yoni table is symmetric with 4 on the diagonal and 0 for the 7 enemy pairs", () => {
    let zeros = 0;
    for (let i = 0; i < 14; i++) {
      expect(YONI_TABLE[i][i]).toBe(4);
      for (let j = 0; j < 14; j++) {
        expect(YONI_TABLE[i][j]).toBe(YONI_TABLE[j][i]);
        if (YONI_TABLE[i][j] === 0) zeros++;
      }
    }
    expect(zeros).toBe(14);
  });

  it("each gana and nadi has 9 nakshatras", () => {
    for (const g of [0, 1, 2]) expect(NAK_GANA.filter((x) => x === g)).toHaveLength(9);
    for (const n of [0, 1, 2]) expect(NAKSHATRAS.filter((_, i) => nadiOf(i) === n)).toHaveLength(9);
    expect(NAK_YONI).toHaveLength(27);
    expect(nadiOf(NAKSHATRAS.indexOf("Ashwini"))).toBe(0);
    expect(nadiOf(NAKSHATRAS.indexOf("Bharani"))).toBe(1);
    expect(nadiOf(NAKSHATRAS.indexOf("Krittika"))).toBe(2);
    expect(nadiOf(NAKSHATRAS.indexOf("Revati"))).toBe(2);
  });

  it("planet friendships", () => {
    expect(relation("Sun", "Moon")).toBe("friend");
    expect(relation("Moon", "Mercury")).toBe("friend");
    expect(relation("Mercury", "Moon")).toBe("enemy");
    expect(relation("Saturn", "Jupiter")).toBe("neutral");
  });

  it("vashya splits Sagittarius and Capricorn", () => {
    expect(vashyaOf(245)).toBe(1);
    expect(vashyaOf(255)).toBe(0);
    expect(vashyaOf(275)).toBe(0);
    expect(vashyaOf(290)).toBe(2);
  });
});

describe("ashtakoota", () => {
  it("same nakshatra scores 28 with Nadi dosha", () => {
    const r = ashtakoota(moonAt(3), moonAt(3));
    expect(r.total).toBe(28);
    expect(score(r, "nadi")).toBe(0);
    expect(r.doshas[0]).toMatch(/Nadi/);
  });

  it("Ashwini boy with Bharani girl", () => {
    const r = ashtakoota(moonAt(0), moonAt(1));
    expect(r.kootas.map((k) => k.score)).toEqual([1, 2, 3, 2, 5, 6, 7, 8]);
    expect(r.total).toBe(34);
    expect(r.verdict).toBe("Excellent match");
  });

  it("flags Bhakoot dosha for 6/8 signs", () => {
    // Boy Moon in Aries (Ashwini), girl in Virgo (Hasta): Aries is 8th from Virgo.
    const r = ashtakoota(moonAt(0), moonAt(12));
    expect(score(r, "bhakoot")).toBe(0);
    expect(r.doshas.join()).toMatch(/Bhakoot dosha \(6\/8/);
  });

  it("scores are within each koota's maximum", () => {
    for (let b = 0; b < 27; b++)
      for (let g = 0; g < 27; g++) {
        const r = ashtakoota(moonAt(b), moonAt(g));
        for (const k of r.kootas) expect(k.score).toBeLessThanOrEqual(k.max);
        expect(r.total).toBeLessThanOrEqual(36);
      }
  });
});
