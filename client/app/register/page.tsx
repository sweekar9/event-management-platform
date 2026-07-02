"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";
import { AuthShell, Field } from "@/components/AuthShell";
import type { Role } from "@/lib/types";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Exclude<Role, "admin">>("attendee");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setError(null);
    setBusy(true);
    try {
      await register({ name, email, password, role });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create account");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Book tickets as an attendee, or host events as an organizer."
      error={error}
      submitLabel={busy ? "Creating…" : "Create account"}
      onSubmit={onSubmit}
      busy={busy}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <Field label="Full name" value={name} onChange={setName} autoComplete="name" />
      <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
      <Field
        label="Password"
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
      />
      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink">I want to</span>
        <div className="grid grid-cols-2 gap-2">
          <RoleOption
            active={role === "attendee"}
            label="Attend events"
            onClick={() => setRole("attendee")}
          />
          <RoleOption
            active={role === "organizer"}
            label="Host events"
            onClick={() => setRole("organizer")}
          />
        </div>
      </div>
    </AuthShell>
  );
}

function RoleOption({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
        active
          ? "border-primary bg-primary/5 text-primary"
          : "border-border text-ink hover:border-ink"
      }`}
    >
      {label}
    </button>
  );
}
