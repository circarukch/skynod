"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fromSearchParams, type ChartStyle } from "@/lib/birth-details";
import { computeKundali, currentDasha, formatDegrees, signLord } from "@/lib/astro/chart";
import { GRAHAS, RASHIS, SIGNS } from "@/lib/astro/constants";
import { DASHA_THEMES, SIGN_THEMES } from "@/lib/astro/readings";
import { formatOffset } from "@/lib/astro/time";
import SouthIndianChart from "@/components/kundali/SouthIndianChart";
import NorthIndianChart from "@/components/kundali/NorthIndianChart";
import DashaTimeline from "@/components/kundali/DashaTimeline";
import DownloadReportButton from "@/components/report/DownloadReportButton";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const signName = (s: number) => `${RASHIS[s]} (${SIGNS[s]})`;

export default function ChartSummary() {
  const details = fromSearchParams(useSearchParams());
  const kundali = useMemo(() => (details ? computeKundali(details) : null), [details]);
  const [style, setStyle] = useState<ChartStyle | null>(null);
  const [now] = useState(() => new Date());

  if (!details || !kundali) {
    return (
      <div className="card space-y-4 text-center">
        <h1 className="text-xl font-semibold">We need your birth details first</h1>
        <p className="text-muted">The link is incomplete. Please fill in the form again.</p>
        <Link href="/#kundali" className="btn-primary">
          Enter birth details
        </Link>
      </div>
    );
  }

  const chartStyle = style ?? details.chartStyle;
  const { maha, antar } = currentDasha(kundali.dashas, now);
  const lagnaSign = kundali.lagna?.sign;
  const chartTitle = `${chartStyle === "south" ? "South" : "North"} Indian birth chart for ${details.name}`;

  const facts: [string, string][] = [
    ["Lagna (Ascendant)", lagnaSign !== undefined ? signName(lagnaSign) : "Needs birth time"],
    ["Rashi (Moon sign)", signName(kundali.moonSign)],
    ["Nakshatra", `${kundali.nakshatra.name}, pada ${kundali.nakshatra.pada}`],
    ["Sun sign (sidereal)", signName(kundali.sunSign)],
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Kundali for {details.name}</h1>
        <p className="text-sm text-muted">
          {formatDate(details.date)}
          {details.timeUnknown ? ", time not known" : ` at ${details.time}`} · {details.place.name}
        </p>
      </header>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {facts.map(([k, v]) => (
          <div key={k} className="card p-4 sm:p-4">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="mt-1 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">{kundali.lagna ? "Birth chart (Rasi)" : "Moon chart (Chandra Lagna)"}</h2>
          <div className="inline-flex rounded-lg border border-line p-0.5 text-sm" role="group" aria-label="Chart style">
            {(["south", "north"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStyle(s)}
                aria-pressed={chartStyle === s}
                className={`rounded-md px-3 py-1.5 font-medium ${chartStyle === s ? "bg-accent/15 text-foreground" : "text-muted"}`}
              >
                {s === "south" ? "South Indian" : "North Indian"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-center">
          {chartStyle === "south" ? (
            <SouthIndianChart kundali={kundali} title={chartTitle} />
          ) : (
            <NorthIndianChart kundali={kundali} title={chartTitle} />
          )}
        </div>
        {!kundali.lagna && (
          <p className="text-sm text-muted">
            Without a birth time the Lagna and houses can&rsquo;t be fixed, so this chart counts houses from your Moon
            sign. Planet signs are calculated for noon; the Moon may be up to about 6° away from its exact position.
          </p>
        )}
      </section>

      <section className="card">
        <h2 className="mb-3 font-semibold">Planet positions</h2>
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th className="px-2 py-2 font-medium">Graha</th>
                <th className="px-2 py-2 font-medium">Sign</th>
                <th className="px-2 py-2 font-medium">Degree</th>
                <th className="px-2 py-2 font-medium">Nakshatra</th>
                <th className="px-2 py-2 font-medium">House</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {kundali.lagna && (
                <tr>
                  <td className="px-2 py-2 font-semibold text-accent">Lagna</td>
                  <td className="px-2 py-2">{RASHIS[kundali.lagna.sign]}</td>
                  <td className="px-2 py-2 tabular-nums">{formatDegrees(kundali.lagna.degreeInSign)}</td>
                  <td className="px-2 py-2">
                    {kundali.lagna.nakshatra.name} {kundali.lagna.nakshatra.pada}
                  </td>
                  <td className="px-2 py-2">1</td>
                </tr>
              )}
              {kundali.grahas.map((g) => {
                const meta = GRAHAS.find((x) => x.id === g.id)!;
                return (
                  <tr key={g.id}>
                    <td className="px-2 py-2 font-medium">
                      {g.id} <span className="text-muted">({meta.sanskrit})</span>
                      {g.retrograde && g.id !== "Rahu" && g.id !== "Ketu" && (
                        <span className="ml-1 text-xs text-accent" title="Retrograde">R</span>
                      )}
                    </td>
                    <td className="px-2 py-2">{RASHIS[g.sign]}</td>
                    <td className="px-2 py-2 tabular-nums">{formatDegrees(g.degreeInSign)}</td>
                    <td className="px-2 py-2">
                      {g.nakshatra.name} {g.nakshatra.pada}
                    </td>
                    <td className="px-2 py-2">{g.house}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Lahiri ayanamsa {formatDegrees(kundali.ayanamsa)} · Whole-sign houses · Mean nodes · Local time{" "}
          {formatOffset(kundali.utcOffsetMinutes)} ({details.place.timezone})
        </p>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">Your reading</h2>
        {lagnaSign !== undefined && (
          <div>
            <h3 className="text-sm font-semibold text-brand">{RASHIS[lagnaSign]} Lagna</h3>
            <p className="mt-1 text-sm text-muted">
              Your rising sign shapes your personality and how you meet the world. With {SIGNS[lagnaSign]} rising you
              tend to be {SIGN_THEMES[lagnaSign].themes} Its lord, {signLord(lagnaSign)}, is placed in house{" "}
              {kundali.grahas.find((g) => g.id === signLord(lagnaSign))!.house} of your chart.
            </p>
          </div>
        )}
        <div>
          <h3 className="text-sm font-semibold text-brand">{RASHIS[kundali.moonSign]} Rashi</h3>
          <p className="mt-1 text-sm text-muted">
            Your Moon sign describes your mind and emotions, and is the sign used for your daily horoscope. Emotionally
            you are {SIGN_THEMES[kundali.moonSign].themes}
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-brand">{kundali.nakshatra.name} Nakshatra</h3>
          <p className="mt-1 text-sm text-muted">
            You were born with the Moon in {kundali.nakshatra.name}, pada {kundali.nakshatra.pada}, ruled by{" "}
            {kundali.nakshatra.lord}. That is why your life began in the {kundali.nakshatra.lord} Mahadasha.
          </p>
        </div>
        {maha && (
          <div className="rounded-xl bg-accent/10 p-4">
            <h3 className="text-sm font-semibold">
              Now running: {maha.lord} Mahadasha{antar ? `, ${antar.lord} Antardasha` : ""}
            </h3>
            <p className="mt-1 text-sm text-muted">
              Until {maha.end.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}, this period highlights{" "}
              {DASHA_THEMES[maha.lord]}.
              {antar && ` The current sub-period adds a focus on ${DASHA_THEMES[antar.lord]}.`}
            </p>
          </div>
        )}
      </section>

      <DashaTimeline dashas={kundali.dashas} now={now} />

      <section className="card flex flex-col items-center gap-3 text-center">
        <p className="font-semibold">Your Kundali as a PDF</p>
        <p className="text-sm text-muted">
          Both chart styles, planet positions, reading, Manglik check and the full dasha timeline, ready to save or print.
        </p>
        <DownloadReportButton details={details} kundali={kundali} />
      </section>

      <p className="text-xs text-muted">
        Astrology is offered for guidance and reflection. It is not a substitute for medical, legal or financial advice.
      </p>
      <Link href="/#kundali" className="btn-secondary">
        Change details
      </Link>
    </div>
  );
}
