import Link from "next/link";

const LINKS = [
  { href: "/horoscope", label: "Horoscope" },
  { href: "/panchangam", label: "Panchangam" },
  { href: "/muhurtham", label: "Muhurtham" },
  { href: "/matching", label: "Matching" },
];

export default function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface/80 backdrop-blur supports-[backdrop-filter]:bg-surface/70">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-brand">
          <span aria-hidden="true" className="text-accent">✦</span>
          SkyNod
        </Link>
        <nav className="flex items-center gap-5 text-sm" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hidden text-muted hover:text-foreground sm:inline">
              {l.label}
            </Link>
          ))}
          <Link href="/#kundali" className="btn-primary min-h-9 px-3 py-1.5 text-sm">
            Get Kundali
          </Link>
        </nav>
      </div>
      {/* Small screens: links in a scrollable row under the logo. */}
      <nav className="flex gap-5 overflow-x-auto px-4 pb-2.5 text-sm sm:hidden" aria-label="Sections">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="whitespace-nowrap text-muted hover:text-foreground">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
