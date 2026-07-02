"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export function SiteHeader() {
  const { user, logout } = useAuth();
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-xl font-bold text-ink">
          Gatherly
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/events" className="text-muted hover:text-ink">
            Events
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="text-muted hover:text-ink">
                Dashboard
              </Link>
              <button onClick={logout} className="text-muted hover:text-danger">
                Sign out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg border border-border px-3 py-1.5 text-ink hover:border-primary hover:text-primary"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
