"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import PlaceSearch from "@/components/PlaceSearch";
import type { Place } from "@/lib/birth-details";
import { MUHURTHAS, findMuhurthas } from "@/lib/astro/muhurtha";
import { formatLongDate, formatTime, todayIn } from "@/lib/format";
import { DEFAULT_PLACE, loadSavedPlace, placeFromParams, placeToParams, savePlace } from "@/lib/place-params";

const MONTH_RE = /^\d{4}-\d{2}$/;

function shiftMonth(ym: string, n: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

function monthLabel(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
}

export default function MuhurthamView() {
  const router = useRouter();
  const sp = useSearchParams();
  const urlPlace = placeFromParams(sp);
  const [savedPlace] = useState<Place | null>(() => (urlPlace ? null : loadSavedPlace()));
  const place = urlPlace ?? savedPlace ?? DEFAULT_PLACE;
  const urlMonth = sp.get("month");
  const month = urlMonth && MONTH_RE.test(urlMonth) ? urlMonth : todayIn(place.timezone).slice(0, 7);
  const rules = MUHURTHAS.find((m) => m.id === sp.get("event")) ?? MUHURTHAS[0];
  const [editingPlace, setEditingPlace] = useState(false);

  useEffect(() => {
    if (urlPlace) savePlace(urlPlace);
  }, [urlPlace]);

  function go(nextMonth: string, nextPlace: Place) {
    const q = placeToParams(nextPlace, new URLSearchParams({ event: rules.id, month: nextMonth }));
    router.replace(`/muhurtham?${q}`, { scroll: false });
  }

  const result = useMemo(
    () => findMuhurthas(rules, month, place),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rules, month, place.latitude, place.longitude, place.timezone],
  );
  const tz = place.timezone;
  const today = todayIn(tz);
  const panchangamLink = (date: string) => `/panchangam?${placeToParams(place, new URLSearchParams({ date }))}`;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Muhurtham</p>
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{rules.title}</h1>
        <p className="text-sm text-muted">{rules.description}</p>
        <p className="text-sm text-muted">
          {place.name}{" "}
          <button type="button" className="ml-1 font-medium text-accent underline" onClick={() => setEditingPlace((v) => !v)}>
            {editingPlace ? "Cancel" : "Change place"}
          </button>
        </p>
      </header>

      {editingPlace && (
        <div className="card">
          <PlaceSearch
            value={null}
            onChange={(p) => {
              if (p) {
                setEditingPlace(false);
                go(month, p);
              }
            }}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-secondary min-h-10 px-3 py-1.5 text-sm" onClick={() => go(shiftMonth(month, -1), place)}>
          ‹ Previous
        </button>
        <span className="min-w-36 text-center font-semibold">{monthLabel(month)}</span>
        <button type="button" className="btn-secondary min-h-10 px-3 py-1.5 text-sm" onClick={() => go(shiftMonth(month, 1), place)}>
          Next ›
        </button>
      </div>

      {result.days.length === 0 ? (
        <div className="card space-y-1 text-center">
          <p className="font-semibold">No {rules.title.split(" (")[0]} muhurthams in {monthLabel(month)}</p>
          {result.note && <p className="text-sm text-muted">{result.note}</p>}
          <p className="text-sm text-muted">Try the next month.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {result.days.map((d) => (
            <li key={d.date} className={`card ${d.date < today ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-semibold">{formatLongDate(d.date)}</h2>
                <Link href={panchangamLink(d.date)} className="text-sm font-medium text-accent underline">
                  Panchangam
                </Link>
              </div>
              <p className="mb-3 text-xs text-muted">{d.month} masa</p>
              <ul className="space-y-2">
                {d.windows.map((w) => (
                  <li key={w.start.getTime()} className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm">
                    <p className="font-semibold tabular-nums">
                      {formatTime(w.start, tz)} – {formatTime(w.end, tz)}
                    </p>
                    <p className="text-muted">
                      {w.paksha} {w.tithi} · {w.nakshatra} · {w.yoga} yoga
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-muted">
        Times are local to {place.name}. Windows are daytime periods of at least one muhurta (48 minutes) that avoid
        Rahu Kalam, Yamagandam, Gulika Kalam, Vishti karana and inauspicious yogas. Family traditions differ; please
        confirm the final muhurtham with your family priest.
      </p>
    </div>
  );
}
