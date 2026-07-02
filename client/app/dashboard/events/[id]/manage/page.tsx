"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import type { AttendeeRow, EventStats } from "@/lib/types";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { BarChart } from "@/components/BarChart";
import { formatPrice } from "@/lib/format";

export default function ManageEventPage() {
  return (
    <RequireAuth roles={["organizer", "admin"]}>
      <SiteHeader />
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const params = useParams<{ id: string }>();
  const [stats, setStats] = useState<EventStats | null>(null);
  const [attendees, setAttendees] = useState<AttendeeRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    apiFetch<EventStats>(`/events/${params.id}/stats`)
      .then(setStats)
      .catch(() => setError("Could not load this event. You may not manage it."));
    apiFetch<{ attendees: AttendeeRow[] }>(`/events/${params.id}/attendees`)
      .then((d) => setAttendees(d.attendees))
      .catch(() => undefined);
  }, [params.id]);

  useEffect(load, [load]);

  if (error) return <main className="mx-auto max-w-4xl px-6 py-16 text-danger">{error}</main>;
  if (!stats) return <main className="mx-auto max-w-4xl px-6 py-16 text-muted">Loading…</main>;

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
        {stats.event.title}
      </h1>
      <p className="mt-1 text-muted">Manage check-ins and track performance.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Sold" value={`${stats.event.ticketsSold} / ${stats.event.capacity}`} />
        <Stat label="Revenue" value={formatPrice(stats.revenue)} />
        <Stat label="Checked in" value={String(stats.checkedIn)} />
        <Stat label="Check-in rate" value={`${Math.round(stats.checkInRate * 100)}%`} />
      </div>

      <CheckInPanel eventId={params.id} onChecked={load} />

      {stats.bookingsByDay.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-display text-lg font-semibold text-ink">Tickets booked per day</h2>
          <div className="mt-4 rounded-2xl border border-border bg-surface p-5">
            <BarChart
              data={stats.bookingsByDay.map((d) => ({ label: d.date, value: d.tickets }))}
            />
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-ink">
          Attendees ({attendees.length})
        </h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-paper text-left text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Ticket</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((row) => (
                <tr key={row.id} className="border-t border-border bg-surface">
                  <td className="px-4 py-3 text-ink">
                    {typeof row.attendee === "string" ? "—" : row.attendee.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{row.ticketCode}</td>
                  <td className="px-4 py-3 text-ink">{row.quantity}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        row.status === "checked_in" ? "text-success" : "text-muted"
                      }
                    >
                      {row.status.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
              {attendees.length === 0 ? (
                <tr className="border-t border-border bg-surface">
                  <td colSpan={4} className="px-4 py-6 text-center text-muted">
                    No attendees yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function CheckInPanel({ eventId, onChecked }: { eventId: string; onChecked: () => void }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!code.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const { result } = await apiFetch<{ result: { attendeeName: string } }>(
        "/bookings/check-in",
        { method: "POST", body: { ticketCode: code.trim() } },
      );
      setResult(`Checked in ${result.attendeeName}.`);
      setCode("");
      onChecked();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Check-in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-border bg-surface p-5">
      <h2 className="font-display text-lg font-semibold text-ink">Check in a ticket</h2>
      <p className="mt-1 text-sm text-muted">
        Scan the attendee&apos;s QR code into the field, or type the ticket code.
      </p>
      <div className="mt-3 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="TKT-XXXX-XXXX-XX"
          className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 font-mono text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          onClick={submit}
          disabled={busy}
          className="rounded-xl bg-primary px-5 py-2.5 font-medium text-white hover:bg-primary-dark disabled:opacity-60"
        >
          {busy ? "Checking…" : "Check in"}
        </button>
      </div>
      {result ? <p className="mt-3 text-sm text-success">{result}</p> : null}
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      <p className="mt-2 font-mono text-xs text-muted">event: {eventId.slice(-6)}</p>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-display text-xl font-bold text-ink">{value}</p>
    </div>
  );
}
