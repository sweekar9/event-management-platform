"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { RequireAuth } from "@/components/RequireAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { Field } from "@/components/AuthShell";
import type { Event } from "@/lib/types";

export default function NewEventPage() {
  return (
    <RequireAuth roles={["organizer", "admin"]}>
      <SiteHeader />
      <NewEventForm />
    </RequireAuth>
  );
}

function NewEventForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [capacity, setCapacity] = useState("50");
  const [price, setPrice] = useState("0");
  const [description, setDescription] = useState("");
  const [publish, setPublish] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      const { event } = await apiFetch<{ event: Event }>("/events", {
        method: "POST",
        body: {
          title,
          venue,
          description,
          startsAt: new Date(startsAt).toISOString(),
          capacity: Number(capacity),
          price: Number(price),
          status: publish ? "published" : "draft",
        },
      });
      router.push(`/events/${event.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create event");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Create an event</h1>
      <p className="mt-2 text-muted">Publish it to start selling tickets right away.</p>

      {error ? (
        <p className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        <Field label="Title" value={title} onChange={setTitle} />
        <Field label="Venue" value={venue} onChange={setVenue} />
        <Field label="Starts at" type="datetime-local" value={startsAt} onChange={setStartsAt} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Capacity" type="number" value={capacity} onChange={setCapacity} />
          <Field label="Price (USD)" type="number" value={price} onChange={setPrice} />
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={publish}
            onChange={(e) => setPublish(e.target.checked)}
          />
          Publish immediately (uncheck to save as draft)
        </label>
        <button
          onClick={submit}
          disabled={busy}
          className="w-full rounded-xl bg-primary px-4 py-3 font-medium text-white transition hover:bg-primary-dark disabled:opacity-60"
        >
          {busy ? "Creating…" : "Create event"}
        </button>
      </div>
    </main>
  );
}
