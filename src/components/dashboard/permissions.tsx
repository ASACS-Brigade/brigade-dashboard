"use client";

import { createContext, useContext } from "react";
import type { AdminUser } from "@/lib/types";

type DashboardPermissions = {
  user: AdminUser;
  isSuperAdmin: boolean;
  canWriteContent: boolean;
  canManageEvents: boolean;
  canChangeOwnPassword: boolean;
  isReadOnly: boolean;
};

const PermissionsContext = createContext<DashboardPermissions | null>(null);

export function DashboardPermissionsProvider({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const canManageEvents = user.role === "SUPER_ADMIN" || user.role === "ADMIN";
  const canWriteContent =
    user.role === "SUPER_ADMIN" || user.role === "ADMIN" || user.role === "EDITOR";

  return (
    <PermissionsContext.Provider
      value={{
        user,
        isSuperAdmin,
        canWriteContent,
        canManageEvents,
        canChangeOwnPassword: canWriteContent,
        isReadOnly: user.role === "VIEWER",
      }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export function useDashboardPermissions() {
  const value = useContext(PermissionsContext);

  if (!value) {
    throw new Error("useDashboardPermissions must be used inside DashboardShell.");
  }

  return value;
}
