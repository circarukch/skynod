import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface/80 backdrop-blur supports-[backdrop-filter]:bg-surface/70">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-brand">
          <span aria-hidden="true" className="text-accent">✦</span>
          SkyNod
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/panchangam" className="text-muted hover:text-foreground">
            Panchangam
          </Link>
          <Link href="/#kundali" className="btn-primary min-h-9 px-3 py-1.5 text-sm">
            Get Kundali
          </Link>
        </nav>
      </div>
    </header>
  );
}
