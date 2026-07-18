"use client";

import AuthGuard from "@/components/dashboard/auth-guard";
import EventsAdmin from "@/components/dashboard/events-admin";
import DashboardShell from "@/components/dashboard/shell";

export default function EventsPage() {
  return (
    <AuthGuard>
      {(user) => (
        <DashboardShell user={user}>
          <EventsAdmin />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
