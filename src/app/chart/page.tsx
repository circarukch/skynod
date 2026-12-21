import type { Metadata } from "next";
import { Suspense } from "react";
import ChartSummary from "./ChartSummary";

export const metadata: Metadata = {
  title: "Your Kundali",
  robots: { index: false },
};

export default function ChartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Suspense fallback={<div className="card text-muted">Loading your details…</div>}>
        <ChartSummary />
      </Suspense>
    </div>
  );
}
