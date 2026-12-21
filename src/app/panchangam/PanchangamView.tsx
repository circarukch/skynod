"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import PlaceSearch from "@/components/PlaceSearch";
import type { Place } from "@/lib/birth-details";
import { computePanchanga, type LimbSpan, type TimeRange } from "@/lib/astro/panchanga";
import { formatLongDate, formatTime, todayIn } from "@/lib/format";
import { DEFAULT_PLACE, loadSavedPlace, placeFromParams, placeToParams, savePlace } from "@/lib/place-params";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function shiftDate(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export default function PanchangamView() {
  const router = useRouter();
  const sp = useSearchParams();
  const urlPlace = placeFromParams(sp);
  const urlDate = sp.get("date");

  // With no place in the link, use the last place this visitor picked.
  const [savedPlace] = useState<Place | null>(() => (urlPlace ? null : loadSavedPlace()));
  const place = urlPlace ?? savedPlace ?? DEFAULT_PLACE;
  const date = urlDate && DATE_RE.test(urlDate) ? urlDate : todayIn(place.timezone);

  const [editingPlace, setEditingPlace] = useState(false);

  function go(nextDate: string, nextPlace: Place) {
    const q = placeToParams(nextPlace, new URLSearchParams({ date: nextDate }));
    router.replace(`/panchangam?${q}`, { scroll: false });
  }

  useEffect(() => {
    if (urlPlace) savePlace(urlPlace);
  }, [urlPlace]);

  const result = useMemo(() => {
    try {
      return { p: computePanchanga(date, place), error: "" };
    } catch (e) {
      return { p: null, error: (e as Error).message };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, place.latitude, place.longitude, place.timezone]);

  const tz = place.timezone;
  const t = (d: Date | null, withDay = false) => formatTime(d, tz, withDay);
  const range = (r: TimeRange) => `${t(r.start)} – ${t(r.end)}`;
  const limb = (list: LimbSpan[]) =>
    list.map((s, i) => (
      <span key={i} className="block">
        <span className="font-semibold">{s.name}</span>
        <span className="text-muted">{s.end ? ` until ${t(s.end, true)}` : i > 0 ? " till next sunrise" : " all day"}</span>
      </span>
    ));

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Panchangam</p>
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">{formatLongDate(date)}</h1>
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
                go(date, p);
              }
            }}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-secondary min-h-10 px-3 py-1.5 text-sm" onClick={() => go(shiftDate(date, -1), place)}>
          ‹ Previous day
        </button>
        <input
          type="date"
          aria-label="Date"
          className="field-input w-auto min-h-10 py-1.5"
          value={date}
          onChange={(e) => DATE_RE.test(e.target.value) && go(e.target.value, place)}
        />
        <button type="button" className="btn-secondary min-h-10 px-3 py-1.5 text-sm" onClick={() => go(shiftDate(date, 1), place)}>
          Next day ›
        </button>
        <button type="button" className="min-h-10 px-2 text-sm font-medium text-accent underline" onClick={() => go(todayIn(tz), place)}>
          Today
        </button>
      </div>

      {result.error || !result.p ? (
        <div className="card text-muted">{result.error || "Could not calculate the Panchangam."}</div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                ["Sunrise", t(result.p.sunrise)],
                ["Sunset", t(result.p.sunset)],
                ["Moonrise", t(result.p.moonrise)],
                ["Moonset", t(result.p.moonset)],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="card p-4 sm:p-4">
                <p className="text-xs text-muted">{k}</p>
                <p className="mt-1 font-semibold tabular-nums">{v}</p>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 className="mb-3 font-semibold">Pancha anga (five limbs)</h2>
            <dl className="divide-y divide-line">
              {(
                [
                  ["Vara", <span key="v" className="font-semibold">{result.p.vara}</span>],
                  ["Tithi", <span key="t">{limb(result.p.tithi)}</span>],
                  ["Nakshatra", <span key="n">{limb(result.p.nakshatra)}</span>],
                  ["Yoga", <span key="y">{limb(result.p.yoga)}</span>],
                  ["Karana", <span key="k">{limb(result.p.karana)}</span>],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5 text-sm sm:grid-cols-[8rem_1fr]">
                  <dt className="text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card">
            <h2 className="mb-3 font-semibold">Timings to avoid and to use</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["Rahu Kalam", range(result.p.rahuKalam), "avoid"],
                  ["Yamagandam", range(result.p.yamagandam), "avoid"],
                  ["Gulika Kalam", range(result.p.gulikaKalam), "avoid"],
                  ["Abhijit Muhurtham", range(result.p.abhijit), "good"],
                ] as const
              ).map(([k, v, kind]) => (
                <div
                  key={k}
                  className={`rounded-xl border p-4 ${kind === "good" ? "border-emerald-500/40 bg-emerald-500/10" : "border-danger/30 bg-danger/5"}`}
                >
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="mt-1 font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card">
            <h2 className="mb-3 font-semibold">Month and year</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              {(
                [
                  ["Samvatsara", result.p.samvatsara],
                  ["Shaka year", String(result.p.shaka)],
                  ["Masa (month)", `${result.p.month.adhika ? "Adhika " : ""}${result.p.month.name}`],
                  ["Paksha", result.p.paksha],
                  ["Ritu", result.p.ritu],
                  ["Ayana", result.p.ayana],
                  ["Sun sign", result.p.sunSign],
                  ["Moon sign", result.p.moonSign],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="text-xs text-muted">
            Times are local to {place.name} ({tz}). Tithi, Nakshatra, Yoga and Karana are those prevailing at sunrise,
            with end times. Lahiri ayanamsa; Amanta months. Rahu Kalam, Yamagandam and Gulika are eighths of the
            daytime; Abhijit is the 8th of 15 daytime muhurtas.
          </p>
        </>
      )}
    </div>
  );
}
