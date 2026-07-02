"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Booking, Event } from "@/lib/types";
import { SiteHeader } from "@/components/SiteHeader";
import { RequireAuth } from "@/components/RequireAuth";
import { formatDate } from "@/lib/format";

export default function BookingsPage() {
  return (
    <RequireAuth>
      <SiteHeader />
      <BookingsInner />
    </RequireAuth>
  );
}

function BookingsInner() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  useEffect(() => {
    apiFetch<{ bookings: Booking[] }>("/bookings/mine")
      .then((data) => setBookings(data.bookings))
      .catch(() => setBookings([]));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Your tickets</h1>
      <p className="mt-2 text-muted">Every event you have booked, most recent first.</p>

      {bookings === null ? <p className="mt-8 text-muted">Loading…</p> : null}
      {bookings && bookings.length === 0 ? (
        <p className="mt-8 text-muted">
          No bookings yet.{" "}
          <Link href="/events" className="text-primary hover:underline">
            Find an event
          </Link>
          .
        </p>
      ) : null}

      <div className="mt-8 space-y-4">
        {bookings?.map((booking) => {
          const event = booking.event as Event;
          return (
            <div
              key={booking.id}
              className="flex items-center justify-between rounded-2xl border border-border bg-surface px-5 py-4"
            >
              <div className="flex items-center gap-4">
                <div>
                  <p className="font-display font-semibold text-ink">
                    {typeof event === "string" ? "Event" : event.title}
                  </p>
                  <p className="text-sm text-muted">
                    {typeof event === "string" ? "" : formatDate(event.startsAt)} ·{" "}
                    {booking.quantity} ticket{booking.quantity > 1 ? "s" : ""}
                  </p>
                  <p className="mt-1 font-mono text-xs text-primary">{booking.ticketCode}</p>
                  <div className="mt-2">
                    <StatusBadge status={booking.status} />
                  </div>
                </div>
                {booking.qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={booking.qrDataUrl}
                    alt={`QR code for ${booking.ticketCode}`}
                    className="h-24 w-24 rounded-lg border border-border"
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: Booking["status"] }) {
  const styles: Record<Booking["status"], string> = {
    confirmed: "bg-primary/10 text-primary",
    checked_in: "bg-success/10 text-success",
    cancelled: "bg-danger/10 text-danger",
  };
  const label = status.replace("_", " ");
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${styles[status]}`}>
      {label}
    </span>
  );
}
