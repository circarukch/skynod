import type { Metadata } from "next";
import { Suspense } from "react";
import MatchingView from "./MatchingView";

export const metadata: Metadata = {
  title: "Marriage matching (Kundali Milan, 36 Gunas)",
  description:
    "Vedic marriage matching: Ashtakoota Guna Milan score out of 36 with Nadi, Bhakoot and Gana dosha checks and Manglik (Kuja dosha) check.",
};

export default function MatchingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Suspense fallback={<div className="card text-muted">Loading…</div>}>
        <MatchingView />
      </Suspense>
    </div>
  );
}
