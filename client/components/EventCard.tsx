import Link from "next/link";
import type { Event } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/format";

export function EventCard({ event }: { event: Event }) {
  const soldOut = event.seatsAvailable <= 0;
  const organizerName =
    typeof event.organizer === "string" ? "Organizer" : event.organizer.name;

  return (
    <Link
      href={`/events/${event.id}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-30px_rgba(15,27,45,0.5)]"
    >
      <div className="bg-ink px-5 py-4 text-paper">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          {formatPrice(event.price)}
        </p>
        <h3 className="mt-1 font-display text-lg font-semibold text-white">{event.title}</h3>
        <p className="text-sm text-white/70">{formatDate(event.startsAt)}</p>
      </div>
      <div className="ticket-perforation h-3 bg-surface" aria-hidden />
      <div className="flex items-center justify-between px-5 py-4">
        <div className="text-sm text-muted">
          <p className="text-ink">{event.venue}</p>
          <p>by {organizerName}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            soldOut ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
          }`}
        >
          {soldOut ? "Sold out" : `${event.seatsAvailable} left`}
        </span>
      </div>
    </Link>
  );
}
