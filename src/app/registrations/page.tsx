"use client";

import AuthGuard from "@/components/dashboard/auth-guard";
import RegistrationsAdmin from "@/components/dashboard/registrations-admin";
import DashboardShell from "@/components/dashboard/shell";

export default function RegistrationsPage() {
  return (
    <AuthGuard>
      {(user) => (
        <DashboardShell user={user}>
          <RegistrationsAdmin />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
