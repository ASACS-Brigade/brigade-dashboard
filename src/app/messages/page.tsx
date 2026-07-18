"use client";

import AuthGuard from "@/components/dashboard/auth-guard";
import MessagesAdmin from "@/components/dashboard/messages-admin";
import DashboardShell from "@/components/dashboard/shell";

export default function MessagesPage() {
  return (
    <AuthGuard>
      {(user) => (
        <DashboardShell user={user}>
          <MessagesAdmin />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
