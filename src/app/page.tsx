import BirthForm from "@/components/BirthForm";

const FEATURES = [
  {
    title: "Free Kundali",
    body: "Your Vedic birth chart in South or North Indian style, with Lagna, Rashi and Nakshatra.",
  },
  {
    title: "Dasha periods",
    body: "See which Vimshottari Mahadasha and Antardasha you are running, and what comes next.",
  },
  {
    title: "Daily horoscope",
    body: "Short daily and weekly readings for all 12 Rashis, based on today\u2019s planetary positions.",
  },
  {
    title: "Marriage matching",
    body: "Ashtakoota Guna Milan score out of 36, with Manglik check, for any two charts.",
  },
  {
    title: "Panchangam",
    body: "Tithi, Vara, Nakshatra, Yoga and Karana for any day and place.",
  },
  {
    title: "Detailed reports",
    body: "Downloadable PDF reports on career, marriage, finance and yearly predictions.",
  },
];

export default function Home() {
  return (
    <>
      <section
        id="kundali"
        className="mx-auto grid max-w-5xl scroll-mt-20 gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-start"
      >
        <div className="space-y-5 lg:pt-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            Vedic astrology · Jyotisham
          </p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-brand sm:text-5xl">
            Your free Kundali, in seconds.
          </h1>
          <p className="max-w-prose text-lg text-muted">
            Enter your date, time and place of birth. SkyNod calculates your birth chart using
            classical Vedic methods and explains what it means for you.
          </p>
          <ul className="space-y-2 text-sm text-muted">
            <li>✓ Accurate sidereal positions (Lahiri ayanamsa)</li>
            <li>✓ South and North Indian chart styles</li>
            <li>✓ Works on any phone, tablet or computer</li>
          </ul>
        </div>
        <BirthForm />
      </section>

      <section id="features" className="scroll-mt-20 border-t border-line bg-surface/50">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 className="mb-8 text-2xl font-bold tracking-tight text-brand sm:text-3xl">
            Everything in one place
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card">
                <h3 className="mb-1.5 font-semibold">{f.title}</h3>
                <p className="text-sm text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
