import type { DashaPeriod } from "@/lib/astro/chart";

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function DashaTimeline({ dashas, now }: { dashas: DashaPeriod[]; now: Date }) {
  return (
    <section className="card">
      <h2 className="mb-1 font-semibold">Vimshottari Dasha</h2>
      <p className="mb-4 text-sm text-muted">Tap a period to see its Antardashas (sub-periods).</p>
      <ul className="divide-y divide-line">
        {dashas.map((m) => {
          const running = m.start <= now && now < m.end;
          return (
            <li key={m.lord + m.start.getTime()}>
              <details open={running} className="group py-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-1">
                  <span className="font-medium">
                    {m.lord}
                    {running && (
                      <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent">Now</span>
                    )}
                  </span>
                  <span className="text-sm tabular-nums text-muted">
                    {fmt(m.start)} – {fmt(m.end)}
                    <span className="ml-2 inline-block transition group-open:rotate-90" aria-hidden="true">
                      ›
                    </span>
                  </span>
                </summary>
                <ul className="mt-2 grid gap-1 pl-3 text-sm sm:grid-cols-2">
                  {m.sub!.map((a) => {
                    const cur = a.start <= now && now < a.end;
                    return (
                      <li
                        key={a.lord}
                        className={`flex justify-between gap-2 rounded px-2 py-1 ${cur ? "bg-accent/10 font-medium" : ""}`}
                      >
                        <span>
                          {m.lord}–{a.lord}
                        </span>
                        <span className="tabular-nums text-muted">until {fmt(a.end)}</span>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
