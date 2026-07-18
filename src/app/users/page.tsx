"use client";

import AuthGuard from "@/components/dashboard/auth-guard";
import DashboardShell from "@/components/dashboard/shell";
import UsersAdmin from "@/components/dashboard/users-admin";

export default function UsersPage() {
  return (
    <AuthGuard allowedRoles={["SUPER_ADMIN"]}>
      {(user) => (
        <DashboardShell user={user}>
          <UsersAdmin currentUser={user} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
