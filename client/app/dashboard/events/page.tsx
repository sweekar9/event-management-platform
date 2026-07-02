"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { OrganizerOverview } from "@/lib/types";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { BarChart } from "@/components/BarChart";
import { formatDate, formatPrice } from "@/lib/format";

export default function OrganizerEventsPage() {
  return (
    <RequireAuth roles={["organizer", "admin"]}>
      <SiteHeader />
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const [data, setData] = useState<OrganizerOverview | null>(null);

  useEffect(() => {
    apiFetch<OrganizerOverview>("/analytics/overview")
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data) return <main className="mx-auto max-w-5xl px-6 py-10 text-muted">Loading…</main>;

  const { totals, perEvent } = data;

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Your events</h1>
        <Link
          href="/dashboard/events/new"
          className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
        >
          New event
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Events" value={String(totals.events)} />
        <Stat label="Tickets sold" value={totals.ticketsSold.toLocaleString()} />
        <Stat label="Revenue" value={formatPrice(totals.revenue)} />
        <Stat label="Checked in" value={totals.checkedIn.toLocaleString()} />
      </div>

      {perEvent.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-display text-lg font-semibold text-ink">Tickets sold by event</h2>
          <div className="mt-4 rounded-2xl border border-border bg-surface p-5">
            <BarChart data={perEvent.map((e) => ({ label: e.title, value: e.ticketsSold }))} />
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-ink">All events</h2>
        {perEvent.length === 0 ? (
          <p className="mt-3 text-muted">
            You have not created any events yet.{" "}
            <Link href="/dashboard/events/new" className="text-primary hover:underline">
              Create one
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {perEvent.map((event) => (
              <Link
                key={event.id}
                href={`/dashboard/events/${event.id}/manage`}
                className="flex items-center justify-between rounded-2xl border border-border bg-surface px-5 py-4 transition hover:border-primary"
              >
                <div>
                  <p className="font-display font-semibold text-ink">{event.title}</p>
                  <p className="text-sm text-muted">{formatDate(event.startsAt)}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="text-ink">
                    {event.ticketsSold} / {event.capacity} sold
                  </p>
                  <p className="text-muted">{Math.round(event.fillRate * 100)}% full</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}
