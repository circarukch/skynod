"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fromSearchParams } from "@/lib/birth-details";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function ChartSummary() {
  const details = fromSearchParams(useSearchParams());

  if (!details) {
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

  const rows: [string, string][] = [
    ["Name", details.name],
    ["Date of birth", formatDate(details.date)],
    ["Time of birth", details.timeUnknown ? "Not known" : details.time],
    ["Place of birth", details.place.name],
    [
      "Coordinates",
      `${details.place.latitude.toFixed(4)}°, ${details.place.longitude.toFixed(4)}°`,
    ],
    ["Time zone", details.place.timezone],
    ["Chart style", details.chartStyle === "south" ? "South Indian" : "North Indian"],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">
        Kundali for {details.name}
      </h1>
      <section className="card">
        <h2 className="mb-4 font-semibold">Your birth details</h2>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[max-content_1fr]">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="font-medium break-words">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="card border-dashed text-center">
        <p className="font-semibold">Your chart is being prepared</p>
        <p className="mt-1 text-sm text-muted">
          Planet positions, Lagna, Nakshatra and Dasha periods will appear here.
        </p>
      </section>
      {details.timeUnknown && (
        <p className="text-sm text-muted">
          Without a birth time, the Lagna (ascendant) and houses can&rsquo;t be fixed exactly. Your
          Moon sign and Nakshatra will still be shown.
        </p>
      )}
      <Link href="/#kundali" className="btn-secondary">
        Change details
      </Link>
    </div>
  );
}
