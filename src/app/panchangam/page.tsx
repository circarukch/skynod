import type { Metadata } from "next";
import { Suspense } from "react";
import PanchangamView from "./PanchangamView";

export const metadata: Metadata = {
  title: "Panchangam today: Tithi, Nakshatra, Rahu Kalam, Yamagandam",
  description:
    "Daily Panchangam for any city: Tithi, Nakshatra, Yoga, Karana, Vara, sunrise and sunset, Rahu Kalam, Yamagandam, Gulika Kalam and Abhijit Muhurtham.",
};

export default function PanchangamPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Suspense fallback={<div className="card text-muted">Loading Panchangam…</div>}>
        <PanchangamView />
      </Suspense>
    </div>
  );
}
