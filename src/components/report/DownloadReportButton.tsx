"use client";

import { useState } from "react";
import type { BirthDetails } from "@/lib/birth-details";
import type { Kundali } from "@/lib/astro/chart";

export default function DownloadReportButton({ details, kundali }: { details: BirthDetails; kundali: Kundali }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function download() {
    setBusy(true);
    setError("");
    try {
      // Loaded on demand so the PDF library doesn't slow down the page.
      const [{ pdf }, { default: KundaliReport }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./KundaliReport"),
      ]);
      const blob = await pdf(<KundaliReport details={details} kundali={kundali} generatedAt={new Date()} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SkyNod-Kundali-${details.name.replace(/[^\w]+/g, "-")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      console.error(e);
      setError("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" className="btn-primary" onClick={download} disabled={busy}>
        {busy ? "Preparing PDF…" : "Download PDF report"}
      </button>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
