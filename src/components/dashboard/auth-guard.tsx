"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, clearStoredAuth, getStoredToken } from "@/lib/api";
import type { AdminUser } from "@/lib/types";

export default function AuthGuard({
  children,
  allowedRoles,
}: {
  children: (user: AdminUser) => React.ReactNode;
  allowedRoles?: string[];
}) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    apiRequest<AdminUser>("/auth/me", { auth: true })
      .then(setUser)
      .catch(() => {
        clearStoredAuth();
        router.replace("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="rounded-lg border border-slate-200 bg-white px-6 py-5 text-sm font-semibold text-slate-600 shadow-sm">
          Loading dashboard...
        </div>
      </main>
    );
  }

  if (!user) return null;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="max-w-md rounded-lg border border-slate-200 bg-white px-6 py-5 text-center shadow-sm">
          <h1 className="text-xl font-black text-slate-950">Access denied</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            This page is only available to Super Admin accounts.
          </p>
        </div>
      </main>
    );
  }

  return children(user);
}
