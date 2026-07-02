import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-xl font-bold tracking-tight text-ink">
          Gatherly
        </span>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/events" className="text-muted hover:text-ink">
            Browse events
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-border px-3 py-1.5 text-ink hover:border-primary hover:text-primary"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="rise">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Events · Tickets · Check-in
          </p>
          <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-ink md:text-6xl">
            Run the whole event, not just the invite.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Create an event, sell tickets, scan attendees in at the door with a QR
            code, and watch it fill up in real time. One platform for organizers and
            the people who show up.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/events"
              className="rounded-xl bg-primary px-5 py-3 font-medium text-white transition hover:bg-primary-dark"
            >
              Find an event
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-border px-5 py-3 font-medium text-ink transition hover:border-ink"
            >
              Host your own
            </Link>
          </div>
        </div>

        <TicketStub />
      </section>

      <FeatureRow />

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted">
        Built with Next.js and an Express + MongoDB API. A portfolio project.
      </footer>
    </main>
  );
}

function TicketStub() {
  return (
    <div className="rise mx-auto w-full max-w-sm">
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_20px_60px_-25px_rgba(15,27,45,0.35)]">
        <div className="bg-ink px-6 py-5 text-paper">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            Admit one
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-white">
            Midnight Synth Live
          </h2>
          <p className="text-sm text-white/70">Sat · 9:00 PM · The Foundry</p>
        </div>

        <div className="ticket-perforation h-4 bg-surface" aria-hidden />

        <div className="flex items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-xs text-muted">Seat</p>
            <p className="font-mono text-lg text-ink">GA-142</p>
            <p className="mt-3 text-xs text-muted">Holder</p>
            <p className="text-sm text-ink">A. Attendee</p>
          </div>
          <div className="grid h-24 w-24 place-items-center rounded-lg border border-border bg-paper">
            <QrGlyph />
          </div>
        </div>

        <div className="border-t border-dashed border-border px-6 py-3">
          <p className="font-mono text-[11px] tracking-wider text-muted">
            TKT-9F3A-2201-B7
          </p>
        </div>
      </div>
    </div>
  );
}

/* A static QR-like glyph for the hero. Real tickets render an actual QR code. */
function QrGlyph() {
  return (
    <svg viewBox="0 0 33 33" className="h-16 w-16" role="img" aria-label="QR code">
      <rect width="33" height="33" fill="var(--color-paper)" />
      <g fill="var(--color-ink)">
        <rect x="0" y="0" width="9" height="9" />
        <rect x="2" y="2" width="5" height="5" fill="var(--color-paper)" />
        <rect x="3" y="3" width="3" height="3" />
        <rect x="24" y="0" width="9" height="9" />
        <rect x="26" y="2" width="5" height="5" fill="var(--color-paper)" />
        <rect x="27" y="3" width="3" height="3" />
        <rect x="0" y="24" width="9" height="9" />
        <rect x="2" y="26" width="5" height="5" fill="var(--color-paper)" />
        <rect x="3" y="27" width="3" height="3" />
        <rect x="12" y="2" width="2" height="2" />
        <rect x="16" y="4" width="2" height="2" />
        <rect x="12" y="8" width="2" height="2" />
        <rect x="20" y="12" width="2" height="2" />
        <rect x="14" y="14" width="2" height="2" />
        <rect x="4" y="14" width="2" height="2" />
        <rect x="24" y="16" width="2" height="2" />
        <rect x="28" y="20" width="2" height="2" />
        <rect x="14" y="20" width="2" height="2" />
        <rect x="18" y="24" width="2" height="2" />
        <rect x="24" y="28" width="2" height="2" />
      </g>
    </svg>
  );
}

function FeatureRow() {
  const features = [
    ["Ticketing", "Set capacity and price, sell tickets, and track seat availability live."],
    ["QR check-in", "Each ticket carries a unique QR code. Scan to admit in one tap."],
    ["Dashboards", "Organizers see sales, attendance, and analytics per event."],
    ["Notifications", "Attendees get an email with their ticket the moment they book."],
  ];
  return (
    <section className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(([title, body]) => (
          <div key={title}>
            <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
