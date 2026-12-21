"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { dailyHoroscope } from "@/lib/astro/horoscope";
import { formatLongDate, todayIn } from "@/lib/format";

const TZ = "Asia/Kolkata";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function shiftDate(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`${n} out of 5`} className="tracking-tight text-accent">
      {"★".repeat(n)}
      <span className="text-line">{"★".repeat(5 - n)}</span>
    </span>
  );
}

export default function HoroscopeView() {
  const router = useRouter();
  const sp = useSearchParams();
  const urlDate = sp.get("date");
  const date = urlDate && DATE_RE.test(urlDate) ? urlDate : todayIn(TZ);
  const forecasts = useMemo(() => dailyHoroscope(date, TZ), [date]);
  const go = (d: string) => router.replace(`/horoscope?date=${d}`, { scroll: false });

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Daily horoscope</p>
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{formatLongDate(date)}</h1>
        <p className="text-sm text-muted">
          Based on your Rashi (Moon sign) and today&rsquo;s planetary transits. Don&rsquo;t know your Rashi?{" "}
          <Link href="/#kundali" className="font-medium text-accent underline">
            Get your Kundali
          </Link>
          .
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-secondary min-h-10 px-3 py-1.5 text-sm" onClick={() => go(shiftDate(date, -1))}>
          ‹ Yesterday
        </button>
        <button type="button" className="btn-secondary min-h-10 px-3 py-1.5 text-sm" onClick={() => go(todayIn(TZ))}>
          Today
        </button>
        <button type="button" className="btn-secondary min-h-10 px-3 py-1.5 text-sm" onClick={() => go(shiftDate(date, 1))}>
          Tomorrow ›
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {forecasts.map((f) => (
          <article key={f.sign} id={f.english.toLowerCase()} className="card flex scroll-mt-24 flex-col gap-3">
            <header className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-brand">{f.rashi}</h2>
                <p className="text-xs text-muted">{f.english}</p>
              </div>
              <Stars n={f.rating} />
            </header>
            <p className="text-sm">{f.summary}</p>
            {f.highlights.length > 0 && (
              <ul className="space-y-1 text-sm text-muted">
                {f.highlights.map((h) => (
                  <li key={h}>✓ {h}</li>
                ))}
              </ul>
            )}
            {f.cautions.length > 0 && (
              <ul className="space-y-1 text-sm text-danger">
                {f.cautions.map((c) => (
                  <li key={c}>! {c}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      <p className="text-xs text-muted">
        Calculated for {formatLongDate(date)} at noon IST using sidereal (Lahiri) positions. General forecasts by Moon
        sign; your full birth chart gives a more personal picture.
      </p>
    </div>
  );
}
