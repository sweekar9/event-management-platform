"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Event } from "@/lib/types";
import { EventCard } from "@/components/EventCard";
import { SiteHeader } from "@/components/SiteHeader";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ events: Event[] }>("/events", { auth: false })
      .then((data) => setEvents(data.events))
      .catch(() => setError("Could not load events. Is the API running?"));
  }, []);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Upcoming events
        </h1>
        <p className="mt-2 text-muted">Find something to go to. Book in a couple of taps.</p>

        {error ? <p className="mt-8 text-danger">{error}</p> : null}

        {events === null && !error ? (
          <p className="mt-8 text-muted">Loading…</p>
        ) : null}

        {events && events.length === 0 ? (
          <p className="mt-8 text-muted">No published events yet. Check back soon.</p>
        ) : null}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events?.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </main>
    </>
  );
}
