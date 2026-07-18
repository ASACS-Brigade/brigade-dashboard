"use client";

import AuthGuard from "@/components/dashboard/auth-guard";
import Overview from "@/components/dashboard/overview";
import DashboardShell from "@/components/dashboard/shell";

export default function Home() {
  return (
    <AuthGuard>
      {(user) => (
        <DashboardShell user={user}>
          <Overview />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
