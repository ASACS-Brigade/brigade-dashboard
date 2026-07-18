"use client";

import ArticlesAdmin from "@/components/dashboard/articles-admin";
import AuthGuard from "@/components/dashboard/auth-guard";
import DashboardShell from "@/components/dashboard/shell";

export default function ArticlesPage() {
  return (
    <AuthGuard>
      {(user) => (
        <DashboardShell user={user}>
          <ArticlesAdmin />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
