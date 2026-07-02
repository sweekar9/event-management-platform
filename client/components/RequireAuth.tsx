"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import type { Role } from "@/lib/types";

// Client-side guard. Redirects unauthenticated users to /login and, when roles
// are given, blocks users who lack the required role.
export function RequireAuth({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: Role[];
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (roles && !roles.includes(user.role)) router.replace("/dashboard");
  }, [user, loading, roles, router]);

  if (loading || !user) {
    return <div className="p-10 text-sm text-muted">Loading…</div>;
  }
  if (roles && !roles.includes(user.role)) {
    return <div className="p-10 text-sm text-muted">Redirecting…</div>;
  }
  return <>{children}</>;
}
