"use client";

import { useAuth } from "@/lib/auth-context";
import { RequireAuth } from "@/components/RequireAuth";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardInner />
    </RequireAuth>
  );
}

function DashboardInner() {
  const { user, logout } = useAuth();
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-ink">Dashboard</h1>
        <button onClick={logout} className="text-sm text-muted hover:text-danger">
          Sign out
        </button>
      </div>
      <p className="mt-4 text-muted">
        Signed in as <span className="text-ink">{user?.name}</span> ·{" "}
        <span className="font-mono text-sm text-primary">{user?.role}</span>
      </p>
      <p className="mt-8 text-sm text-muted">
        Event, booking, and analytics views are added in later commits.
      </p>
    </main>
  );
}
