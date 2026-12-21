import { Document, Line, Page, Polygon, Rect, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import type { BirthDetails } from "@/lib/birth-details";
import { currentDasha, formatDegrees, signLord, type Kundali } from "@/lib/astro/chart";
import { GRAHAS, NAKSHATRAS, RASHIS, SIGNS, SIGN_SHORT } from "@/lib/astro/constants";
import { manglik } from "@/lib/astro/matching";
import { DASHA_THEMES, SIGN_THEMES } from "@/lib/astro/readings";
import { formatOffset } from "@/lib/astro/time";
import { itemsBySign } from "@/components/kundali/chartData";
import { HOUSES, LAYOUT, labelPositions, numPosition } from "@/components/kundali/NorthIndianChart";
import { CELLS } from "@/components/kundali/SouthIndianChart";

const BRAND = "#3b2a7a";
const ACCENT = "#c2410c";
const MUTED = "#625b7a";
const LINE = "#d9cfbd";

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#1f1a36", lineHeight: 1.45 },
  brand: { fontSize: 12, fontFamily: "Helvetica-Bold", color: ACCENT },
  h1: { fontSize: 22, fontFamily: "Helvetica-Bold", color: BRAND, marginTop: 6, marginBottom: 4, lineHeight: 1.2 },
  h2: { fontSize: 13, fontFamily: "Helvetica-Bold", color: BRAND, marginTop: 14, marginBottom: 6 },
  h3: { fontSize: 11, fontFamily: "Helvetica-Bold", marginTop: 8, marginBottom: 2 },
  muted: { color: MUTED },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE, paddingVertical: 3 },
  th: { fontFamily: "Helvetica-Bold", color: MUTED, fontSize: 9 },
  factBox: { width: "48%", borderWidth: 0.5, borderColor: LINE, borderRadius: 4, padding: 6, marginBottom: 6 },
  // Positioned from the top: with a page lineHeight set, "bottom" hides fixed, rendered text (A4 = 842pt tall).
  footer: { position: "absolute", top: 812, left: 40, right: 40, fontSize: 8, color: MUTED, textAlign: "center" },
});

function SouthChart({ k }: { k: Kundali }) {
  const items = itemsBySign(k);
  const first = k.lagna?.sign ?? k.moonSign;
  const S = 60;
  return (
    <Svg width={240} height={240} viewBox="0 0 240 240">
      <Rect x={0.5} y={0.5} width={239} height={239} stroke="#1f1a36" strokeWidth={1} fill="white" />
      {CELLS.map(([row, col], sign) => (
        <Rect key={sign} x={col * S} y={row * S} width={S} height={S} stroke="#1f1a36" strokeWidth={0.75}
          fill={sign === first ? "#fde7d8" : "white"} />
      ))}
      {CELLS.map(([row, col], sign) => (
        <Text key={`t${sign}`} x={col * S + S - 4} y={row * S + 9} style={{ fontSize: 6, fill: MUTED }} textAnchor="end">
          {SIGN_SHORT[sign]}
        </Text>
      ))}
      {CELLS.flatMap(([row, col], sign) =>
        items[sign].map((it, i) => (
          <Text key={`${sign}-${it.label}`} x={col * S + (i % 2 === 0 ? 5 : 32)} y={row * S + 22 + Math.floor(i / 2) * 11}
            style={{ fontSize: 8, fontFamily: "Helvetica-Bold", fill: it.isLagna ? ACCENT : "#1f1a36" }}>
            {it.label}
          </Text>
        )),
      )}
    </Svg>
  );
}

function NorthChart({ k }: { k: Kundali }) {
  const items = itemsBySign(k);
  const first = k.lagna?.sign ?? k.moonSign;
  const f = 0.6; // 400 -> 240
  return (
    <Svg width={240} height={240} viewBox="0 0 240 240">
      <Rect x={0.5} y={0.5} width={239} height={239} stroke="#1f1a36" strokeWidth={1} fill="white" />
      {HOUSES.map((pts, h) => (
        <Polygon key={h} points={pts.map(([x, y]) => `${x * f},${y * f}`).join(" ")} stroke="#1f1a36" strokeWidth={0.75}
          fill={h === 0 ? "#fde7d8" : "white"} />
      ))}
      {HOUSES.map((_, h) => {
        const sign = (first + h) % 12;
        const l = LAYOUT[h];
        const spots = labelPositions(l, items[sign].length);
        return [
          <Text key={`n${h}`} x={numPosition(l, items[sign].length)[0] * f} y={numPosition(l, items[sign].length)[1] * f} style={{ fontSize: 6, fill: MUTED }} textAnchor="middle">
            {String(sign + 1)}
          </Text>,
          ...items[sign].map((it, i) => (
            <Text key={`${h}-${it.label}`} x={spots[i][0] * f} y={spots[i][1] * f} textAnchor="middle"
              style={{ fontSize: 7.5, fontFamily: "Helvetica-Bold", fill: it.isLagna ? ACCENT : "#1f1a36" }}>
              {it.label}
            </Text>
          )),
        ];
      })}
      <Line x1={0} y1={0} x2={0} y2={0} stroke="white" />
    </Svg>
  );
}

function Footer({ name }: { name: string }) {
  return (
    <Text
      style={s.footer}
      fixed
      render={({ pageNumber, totalPages }) => `SkyNod Vedic Astrology · Report for ${name} · Page ${pageNumber} of ${totalPages}`}
    />
  );
}

const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function KundaliReport({ details, kundali: k, generatedAt }: { details: BirthDetails; kundali: Kundali; generatedAt: Date }) {
  const { maha, antar } = currentDasha(k.dashas, generatedAt);
  const m = manglik(k);
  const isManglik = m.fromLagna ?? m.fromMoon;
  const lagnaSign = k.lagna?.sign;
  const [y, mo, d] = details.date.split("-").map(Number);
  const birthDate = new Date(Date.UTC(y, mo - 1, d)).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

  return (
    <Document title={`Kundali report - ${details.name}`} author="SkyNod" creator="SkyNod">
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>SkyNod · Vedic Astrology</Text>
        <Text style={s.h1}>Kundali report for {details.name}</Text>
        <Text style={s.muted}>
          Born {birthDate}{details.timeUnknown ? " (time not known)" : ` at ${details.time}`} · {details.place.name}
        </Text>
        <Text style={[s.muted, { fontSize: 8 }]}>
          {details.place.latitude.toFixed(4)}°, {details.place.longitude.toFixed(4)}° · {details.place.timezone} ({formatOffset(k.utcOffsetMinutes)}) ·
          Lahiri ayanamsa {formatDegrees(k.ayanamsa, true)}
        </Text>

        <Text style={s.h2}>Key facts</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
          {[
            ["Lagna (Ascendant)", lagnaSign !== undefined ? `${RASHIS[lagnaSign]} (${SIGNS[lagnaSign]})` : "Needs birth time"],
            ["Rashi (Moon sign)", `${RASHIS[k.moonSign]} (${SIGNS[k.moonSign]})`],
            ["Nakshatra", `${k.nakshatra.name}, pada ${k.nakshatra.pada}`],
            ["Manglik", isManglik ? "Yes" : "No"],
          ].map(([a, b]) => (
            <View key={a} style={s.factBox}>
              <Text style={[s.muted, { fontSize: 8 }]}>{a}</Text>
              <Text style={{ fontFamily: "Helvetica-Bold" }}>{b}</Text>
            </View>
          ))}
        </View>

        <Text style={s.h2}>{k.lagna ? "Birth chart (Rasi)" : "Moon chart (Chandra Lagna)"}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <Text style={[s.muted, { fontSize: 8, marginBottom: 4 }]}>South Indian</Text>
            <SouthChart k={k} />
          </View>
          <View>
            <Text style={[s.muted, { fontSize: 8, marginBottom: 4 }]}>North Indian</Text>
            <NorthChart k={k} />
          </View>
        </View>
        <Footer name={details.name} />
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.h2}>Planet positions</Text>
        <View style={s.row}>
          {["Graha", "Rashi", "Degree", "Nakshatra", "House"].map((h, i) => (
            <Text key={h} style={[s.th, { width: ["24%", "18%", "18%", "28%", "12%"][i] }]}>{h}</Text>
          ))}
        </View>
        {k.lagna && (
          <View style={s.row}>
            <Text style={{ width: "24%", fontFamily: "Helvetica-Bold", color: ACCENT }}>Lagna</Text>
            <Text style={{ width: "18%" }}>{RASHIS[k.lagna.sign]}</Text>
            <Text style={{ width: "18%" }}>{formatDegrees(k.lagna.degreeInSign, true)}</Text>
            <Text style={{ width: "28%" }}>{k.lagna.nakshatra.name} {k.lagna.nakshatra.pada}</Text>
            <Text style={{ width: "12%" }}>1</Text>
          </View>
        )}
        {k.grahas.map((g) => (
          <View key={g.id} style={s.row}>
            <Text style={{ width: "24%" }}>
              {g.id} ({GRAHAS.find((x) => x.id === g.id)!.sanskrit}){g.retrograde && g.id !== "Rahu" && g.id !== "Ketu" ? " R" : ""}
            </Text>
            <Text style={{ width: "18%" }}>{RASHIS[g.sign]}</Text>
            <Text style={{ width: "18%" }}>{formatDegrees(g.degreeInSign, true)}</Text>
            <Text style={{ width: "28%" }}>{g.nakshatra.name} {g.nakshatra.pada}</Text>
            <Text style={{ width: "12%" }}>{g.house}</Text>
          </View>
        ))}

        <Text style={s.h2}>Reading</Text>
        {lagnaSign !== undefined && (
          <>
            <Text style={s.h3}>{RASHIS[lagnaSign]} Lagna</Text>
            <Text>
              Your rising sign shapes your personality and how you meet the world. With {SIGNS[lagnaSign]} rising you tend
              to be {SIGN_THEMES[lagnaSign].themes} Its lord, {signLord(lagnaSign)}, is placed in house{" "}
              {k.grahas.find((g) => g.id === signLord(lagnaSign))!.house}.
            </Text>
          </>
        )}
        <Text style={s.h3}>{RASHIS[k.moonSign]} Rashi</Text>
        <Text>
          Your Moon sign describes your mind and emotions. Emotionally you are {SIGN_THEMES[k.moonSign].themes}
        </Text>
        <Text style={s.h3}>{NAKSHATRAS[k.nakshatra.index]} Nakshatra</Text>
        <Text>
          You were born with the Moon in {k.nakshatra.name}, pada {k.nakshatra.pada}, ruled by {k.nakshatra.lord}, so
          your life began in the {k.nakshatra.lord} Mahadasha.
        </Text>
        <Text style={s.h3}>Manglik (Kuja dosha)</Text>
        <Text>
          Mars is in house {m.marsHouseFromLagna ?? "?"} from the Lagna and {m.marsHouseFromMoon} from the Moon.{" "}
          {isManglik ? "This chart is Manglik; consider it when matching for marriage." : "This chart is not Manglik."}
        </Text>
        {maha && (
          <>
            <Text style={s.h3}>Current period</Text>
            <Text>
              As of {fmtDate(generatedAt)} you are running {maha.lord} Mahadasha{antar ? ` and ${antar.lord} Antardasha` : ""}.
              Until {fmtDate(maha.end)} this period highlights {DASHA_THEMES[maha.lord]}.
            </Text>
          </>
        )}
        <Footer name={details.name} />
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.h2}>Vimshottari Dasha timeline</Text>
        {k.dashas.map((md) => (
          <View key={md.lord + md.start.getTime()} wrap={false} style={{ marginBottom: 6 }}>
            <Text style={{ fontFamily: "Helvetica-Bold" }}>
              {md.lord} Mahadasha: {fmtDate(md.start)} to {fmtDate(md.end)}
            </Text>
            <Text style={[s.muted, { fontSize: 8.5 }]}>
              {md.sub!.map((a) => `${a.lord} until ${fmtDate(a.end)}`).join("  ·  ")}
            </Text>
          </View>
        ))}
        <Text style={[s.muted, { fontSize: 8, marginTop: 14 }]}>
          Generated by SkyNod on {fmtDate(generatedAt)}. Sidereal zodiac, Lahiri ayanamsa, whole-sign houses, mean
          nodes. Astrology is offered for guidance and reflection; it is not a substitute for medical, legal or
          financial advice.
        </Text>
        <Footer name={details.name} />
      </Page>
    </Document>
  );
}
