"use client";

import AuthGuard from "@/components/dashboard/auth-guard";
import GalleryAdmin from "@/components/dashboard/gallery-admin";
import DashboardShell from "@/components/dashboard/shell";

export default function GalleryPage() {
  return (
    <AuthGuard>
      {(user) => (
        <DashboardShell user={user}>
          <GalleryAdmin />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
