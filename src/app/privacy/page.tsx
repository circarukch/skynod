import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-brand">Privacy</h1>
      <p className="text-muted">
        SkyNod uses your name, date, time and place of birth only to calculate your chart. In this
        early version nothing is stored on our servers: your details stay in the page address in
        your own browser.
      </p>
      <p className="text-muted">
        To find your place of birth, the city name you type is sent to the Open-Meteo geocoding
        service to look up its coordinates and time zone.
      </p>
      <p className="text-sm text-muted">
        This page will be expanded before accounts and payments are added.
      </p>
    </article>
  );
}
