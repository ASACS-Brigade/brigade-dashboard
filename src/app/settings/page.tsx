"use client";

import AuthGuard from "@/components/dashboard/auth-guard";
import SettingsAdmin from "@/components/dashboard/settings-admin";
import DashboardShell from "@/components/dashboard/shell";

export default function SettingsPage() {
  return (
    <AuthGuard allowedRoles={["SUPER_ADMIN"]}>
      {(user) => (
        <DashboardShell user={user}>
          <SettingsAdmin />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
