import type { Kundali } from "@/lib/astro/chart";
import { itemsBySign } from "./chartData";

const W = 400;
const A: [number, number] = [0, 0], B: [number, number] = [W, 0], C: [number, number] = [W, W], D: [number, number] = [0, W];
const T: [number, number] = [W / 2, 0], R: [number, number] = [W, W / 2], Bm: [number, number] = [W / 2, W], L: [number, number] = [0, W / 2];
const O: [number, number] = [W / 2, W / 2];
const P1: [number, number] = [W / 4, W / 4], P2: [number, number] = [(3 * W) / 4, W / 4];
const P3: [number, number] = [(3 * W) / 4, (3 * W) / 4], P4: [number, number] = [W / 4, (3 * W) / 4];

// Houses 1..12, counter-clockwise from the top diamond.
export const HOUSES: [number, number][][] = [
  [T, P2, O, P1], [A, T, P1], [A, P1, L], [L, P1, O, P4],
  [L, P4, D], [D, P4, Bm], [Bm, P4, O, P3], [Bm, P3, C],
  [C, P3, R], [R, P3, O, P2], [R, P2, B], [B, P2, T],
];

// Where to put the sign number and the planet labels in each house.
// "h" triangles have their wide side on the top/bottom edge, "v" triangles on the left/right edge.
export type Layout = { num: [number, number]; at: [number, number]; kind: "diamond" | "h" | "v"; grow: 1 | -1 };
export const LAYOUT: Layout[] = [
  { num: [200, 62], at: [200, 100], kind: "diamond", grow: 1 },
  { num: [100, 74], at: [100, 22], kind: "h", grow: 1 },
  { num: [74, 104], at: [30, 100], kind: "v", grow: 1 },
  { num: [100, 162], at: [100, 200], kind: "diamond", grow: 1 },
  { num: [74, 304], at: [30, 300], kind: "v", grow: 1 },
  { num: [100, 334], at: [100, 386], kind: "h", grow: -1 },
  { num: [200, 262], at: [200, 300], kind: "diamond", grow: 1 },
  { num: [300, 334], at: [300, 386], kind: "h", grow: -1 },
  { num: [326, 304], at: [370, 300], kind: "v", grow: -1 },
  { num: [300, 162], at: [300, 200], kind: "diamond", grow: 1 },
  { num: [326, 104], at: [370, 100], kind: "v", grow: -1 },
  { num: [300, 74], at: [300, 22], kind: "h", grow: 1 },
];

/** Where to draw the sign number, lifted clear of a second column of labels. */
export function numPosition(l: Layout, n: number): [number, number] {
  return [l.num[0], l.num[1] - (l.kind === "v" && n > 6 ? 22 : 0)];
}

/** Positions for n labels inside a house. */
export function labelPositions(l: Layout, n: number): [number, number][] {
  const [ax, ay] = l.at;
  const out: [number, number][] = [];
  if (l.kind === "h") {
    // Rows of up to 3 along the wide edge, stacking toward the inner point.
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 3);
      const inRow = Math.min(3, n - row * 3);
      const col = i % 3;
      out.push([ax + (col - (inRow - 1) / 2) * 36, ay + l.grow * row * 16]);
    }
  } else if (l.kind === "v") {
    // Columns of up to 6 along the wide edge, stacking toward the inner point.
    for (let i = 0; i < n; i++) {
      const col = Math.floor(i / 6);
      const inCol = Math.min(6, n - col * 6);
      const row = i % 6;
      out.push([ax + l.grow * col * 36, ay + 4 + (row - (inCol - 1) / 2) * 16]);
    }
  } else {
    // Diamonds: two columns once there are more than 3 labels.
    const cols = n > 3 ? 2 : 1;
    const rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      out.push([ax + (cols === 2 ? (col === 0 ? -20 : 20) : 0), ay + 8 + (row - (rows - 1) / 2) * 16]);
    }
  }
  return out;
}

export default function NorthIndianChart({ kundali, title }: { kundali: Kundali; title: string }) {
  const items = itemsBySign(kundali);
  const firstSign = kundali.lagna?.sign ?? kundali.moonSign;
  return (
    <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label={title} className="h-auto w-full max-w-[420px] text-foreground">
      <title>{title}</title>
      <rect x="1" y="1" width={W - 2} height={W - 2} fill="var(--surface)" stroke="currentColor" strokeWidth="2" />
      {HOUSES.map((pts, h) => {
        const sign = (firstSign + h) % 12;
        const list = items[sign];
        const layout = LAYOUT[h];
        const spots = labelPositions(layout, list.length);
        return (
          <g key={h}>
            <polygon
              points={pts.map((p) => p.join(",")).join(" ")}
              fill={h === 0 ? "var(--accent)" : "none"}
              fillOpacity={0.12}
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <text
              x={numPosition(layout, list.length)[0]}
              y={numPosition(layout, list.length)[1]} textAnchor="middle" fontSize="11" fill="var(--muted)">
              {sign + 1}
            </text>
            {list.map((it, i) => (
              <text
                key={it.label}
                x={spots[i][0]}
                y={spots[i][1]}
                textAnchor="middle"
                fontSize="13"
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
    </svg>
  );
}
