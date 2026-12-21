import type { Metadata } from "next";
import { Suspense } from "react";
import MuhurthamView from "./MuhurthamView";

export const metadata: Metadata = {
  title: "Gruhapravesam Muhurtham dates",
  description:
    "Find auspicious Gruhapravesam (house warming) muhurtham dates and times for any month and city, based on Panchangam rules.",
};

export default function MuhurthamPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Suspense fallback={<div className="card text-muted">Loading…</div>}>
        <MuhurthamView />
      </Suspense>
    </div>
  );
}
