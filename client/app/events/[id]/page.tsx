"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Booking, Event } from "@/lib/types";
import { SiteHeader } from "@/components/SiteHeader";
import { formatDate, formatPrice } from "@/lib/format";

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch<{ event: Event }>(`/events/${params.id}`, { auth: false })
      .then((data) => setEvent(data.event))
      .catch(() => setError("Event not found"));
  }, [params.id]);

  useEffect(load, [load]);

  async function book() {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const data = await apiFetch<{ booking: Booking }>("/bookings", {
        method: "POST",
        body: { eventId: params.id, quantity },
      });
      setMessage(`Booked. Your ticket code is ${data.booking.ticketCode}.`);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not book");
    } finally {
      setBusy(false);
    }
  }

  if (error && !event) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-6 py-16 text-danger">{error}</main>
      </>
    );
  }

  if (!event) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-6 py-16 text-muted">Loading…</main>
      </>
    );
  }

  const soldOut = event.seatsAvailable <= 0;
  const canBook = !user || user.role === "attendee" || user.role === "admin";

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
          {formatDate(event.startsAt)}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink">
          {event.title}
        </h1>
        <p className="mt-2 text-muted">{event.venue}</p>

        {event.description ? (
          <p className="mt-6 whitespace-pre-line leading-relaxed text-ink/90">
            {event.description}
          </p>
        ) : null}

        <div className="mt-10 rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-2xl font-semibold text-ink">
              {formatPrice(event.price)}
            </span>
            <span className={soldOut ? "text-danger" : "text-success"}>
              {soldOut ? "Sold out" : `${event.seatsAvailable} of ${event.capacity} left`}
            </span>
          </div>

          {message ? (
            <p className="mt-4 rounded-lg border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : null}

          {!canBook ? (
            <p className="mt-4 text-sm text-muted">
              You are signed in as an organizer. Switch to an attendee account to book.
            </p>
          ) : (
            <div className="mt-4 flex items-center gap-3">
              <label className="text-sm text-muted">Qty</label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                disabled={soldOut}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-ink"
              >
                {Array.from({ length: Math.min(10, Math.max(1, event.seatsAvailable)) }).map(
                  (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ),
                )}
              </select>
              <button
                onClick={book}
                disabled={soldOut || busy}
                className="flex-1 rounded-xl bg-primary px-5 py-2.5 font-medium text-white transition hover:bg-primary-dark disabled:opacity-60"
              >
                {soldOut ? "Sold out" : busy ? "Booking…" : user ? "Book tickets" : "Sign in to book"}
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
