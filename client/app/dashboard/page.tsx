"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <SiteHeader />
      <DashboardInner />
    </RequireAuth>
  );
}

function DashboardInner() {
  const { user } = useAuth();
  if (!user) return null;

  const isStaff = user.role === "organizer" || user.role === "admin";

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
        Hi, {user.name.split(" ")[0]}
      </h1>
      <p className="mt-2 text-muted">
        Signed in as <span className="font-mono text-sm text-primary">{user.role}</span>
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {isStaff ? (
          <>
            <Tile href="/dashboard/events/new" title="Create an event" body="Set capacity, price, and publish." />
            <Tile href="/dashboard/events" title="Your events" body="Sales, check-ins, and analytics." />
          </>
        ) : (
          <>
            <Tile href="/events" title="Browse events" body="Find something to go to." />
            <Tile href="/bookings" title="Your tickets" body="Booking history and QR codes." />
          </>
        )}
      </div>
    </main>
  );
}

function Tile({ href, title, body }: { href: string; title: string; body: string }) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-border bg-surface p-5 transition hover:border-primary"
    >
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-muted">{body}</p>
    </Link>
  );
}
