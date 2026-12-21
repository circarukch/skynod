import type { Metadata } from "next";
import { Suspense } from "react";
import HoroscopeView from "./HoroscopeView";

export const metadata: Metadata = {
  title: "Daily horoscope for all 12 Rashis",
  description:
    "Today's Vedic horoscope for Mesha to Meena, based on the Moon sign and current planetary transits (Gochara), with Chandrashtamam and Sade Sati alerts.",
};

export default function HoroscopePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Suspense fallback={<div className="card text-muted">Loading horoscope…</div>}>
        <HoroscopeView />
      </Suspense>
    </div>
  );
}
