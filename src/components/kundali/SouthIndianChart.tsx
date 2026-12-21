import type { Kundali } from "@/lib/astro/chart";
import { SIGN_SHORT } from "@/lib/astro/constants";
import { itemsBySign } from "./chartData";

// Fixed sign positions on a 4x4 grid: [row, col] for Aries..Pisces.
export const CELLS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3],
  [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0],
];
const S = 100;

export default function SouthIndianChart({ kundali, title }: { kundali: Kundali; title: string }) {
  const items = itemsBySign(kundali);
  const lagnaSign = kundali.lagna?.sign ?? kundali.moonSign;
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={title} className="h-auto w-full max-w-[420px] text-foreground">
      <title>{title}</title>
      <rect x="1" y="1" width="398" height="398" fill="var(--surface)" stroke="currentColor" strokeWidth="2" />
      {CELLS.map(([row, col], sign) => {
        const x = col * S;
        const y = row * S;
        const list = items[sign];
        return (
          <g key={sign}>
            <rect x={x} y={y} width={S} height={S} fill={sign === lagnaSign ? "var(--accent)" : "none"} fillOpacity={0.12} stroke="currentColor" strokeWidth="1.5" />
            {sign === lagnaSign && <line x1={x} y1={y + 22} x2={x + 22} y2={y} stroke="var(--accent)" strokeWidth="2" />}
            <text x={x + S - 6} y={y + 14} textAnchor="end" fontSize="11" fill="var(--muted)">
              {SIGN_SHORT[sign]}
            </text>
            {list.map((it, i) => (
              <text
                key={it.label}
                x={x + (i % 2 === 0 ? 8 : 54)}
                y={y + 36 + Math.floor(i / 2) * 18}
                fontSize="14"
                fontWeight={it.isLagna ? 700 : 600}
                fill={it.isLagna ? "var(--accent)" : "currentColor"}
              >
                <title>{it.title}</title>
                {it.label}
              </text>
            ))}
          </g>
        );
      })}
      <text x="200" y="195" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--brand)">
        {kundali.lagna ? "Rasi" : "Chandra"}
      </text>
      <text x="200" y="215" textAnchor="middle" fontSize="11" fill="var(--muted)">
        {kundali.lagna ? "Birth chart" : "Moon chart"}
      </text>
    </svg>
  );
}
