"use client";

import type { ReactNode } from "react";
import Link from "next/link";

interface AuthShellProps {
  title: string;
  subtitle: string;
  error?: string | null;
  submitLabel: string;
  onSubmit: () => void;
  busy?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  error,
  submitLabel,
  onSubmit,
  busy,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-6xl px-6 py-6">
        <Link href="/" className="font-display text-xl font-bold text-ink">
          Gatherly
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>

          {error ? (
            <p className="mt-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : null}

          <div className="mt-6 space-y-4">
            {children}
            <button
              type="button"
              onClick={onSubmit}
              disabled={busy}
              className="w-full rounded-xl bg-primary px-4 py-3 font-medium text-white transition hover:bg-primary-dark disabled:opacity-60"
            >
              {submitLabel}
            </button>
          </div>

          {footer ? <p className="mt-6 text-center text-sm text-muted">{footer}</p> : null}
        </div>
      </div>
    </main>
  );
}

interface FieldProps {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}

export function Field({ label, type = "text", value, onChange, autoComplete }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}
