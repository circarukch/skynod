import { GRAHAS } from "@/lib/astro/constants";
import type { Kundali } from "@/lib/astro/chart";

export interface ChartItem {
  label: string;
  title: string;
  isLagna?: boolean;
}

/** Items to draw in each sign (index 0 = Aries). */
export function itemsBySign(k: Kundali): ChartItem[][] {
  const bySign: ChartItem[][] = Array.from({ length: 12 }, () => []);
  if (k.lagna) bySign[k.lagna.sign].push({ label: "Asc", title: "Lagna (Ascendant)", isLagna: true });
  for (const g of k.grahas) {
    const short = GRAHAS.find((x) => x.id === g.id)!.short;
    const retro = g.retrograde && g.id !== "Rahu" && g.id !== "Ketu";
    bySign[g.sign].push({
      label: retro ? `${short}(R)` : short,
      title: `${g.id} ${Math.floor(g.degreeInSign)}°${retro ? " retrograde" : ""}`,
    });
  }
  return bySign;
}
