import Link from "next/link";
import BirthForm from "@/components/BirthForm";

const FEATURES: { title: string; body: string; href?: string }[] = [
  {
    title: "Kundali (birth chart)",
    body: "Your Vedic birth chart in South or North Indian style, with Lagna, Rashi and Nakshatra.",
  },
  {
    title: "Dasha periods",
    body: "See which Vimshottari Mahadasha and Antardasha you are running, and what comes next.",
  },
  {
    title: "Daily horoscope",
    body: "Short daily and weekly readings for all 12 Rashis, based on today\u2019s planetary positions.",
    href: "/horoscope",
  },
  {
    title: "Marriage matching",
    body: "Ashtakoota Guna Milan score out of 36, with Manglik check, for any two charts.",
    href: "/matching",
  },
  {
    title: "Panchangam",
    body: "Tithi, Vara, Nakshatra, Yoga and Karana for any day and place, with Rahu Kalam and Yamagandam.",
    href: "/panchangam",
  },
  {
    title: "Gruhapravesam Muhurtham",
    body: "Auspicious house-warming dates and times for any month and city.",
    href: "/muhurtham",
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
            Vedic astrology
          </p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-brand sm:text-5xl">
            Your Kundali, in seconds.
          </h1>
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
                {f.href && (
                  <Link href={f.href} className="mt-3 inline-block text-sm font-medium text-accent underline">
                    Open {f.title}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
