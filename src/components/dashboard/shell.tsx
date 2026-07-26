"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
  Users,
  UserRoundCheck,
} from "lucide-react";
import { apiRequest, clearStoredAuth } from "@/lib/api";
import type { AdminUser } from "@/lib/types";
import { DashboardPermissionsProvider } from "./permissions";
import { useToast } from "./toast";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/articles", label: "Articles", icon: FileText },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/messages", label: "Messages", icon: Inbox },
  { href: "/registrations", label: "Registrations", icon: UserRoundCheck },
  { href: "/users", label: "Admins", icon: Users, superAdminOnly: true },
  { href: "/settings", label: "Settings", icon: Settings, superAdminOnly: true },
];

export default function DashboardShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const canChangeOwnPassword =
    user.role === "SUPER_ADMIN" || user.role === "ADMIN" || user.role === "EDITOR";
  const visibleNavItems = navItems.filter(
    (item) => !item.superAdminOnly || isSuperAdmin,
  );

  const logout = () => {
    clearStoredAuth();
    showToast("Signed out successfully.", "success");
    router.replace("/login");
  };

  const sidebarWidth = collapsed ? "xl:pl-24" : "xl:pl-72";

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChangingPassword(true);

    try {
      await apiRequest("/users/me/password", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(passwordForm),
      });
      setPasswordForm({ currentPassword: "", newPassword: "" });
      setPasswordOpen(false);
      showToast("Password changed successfully.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not change password.",
        "error",
      );
    } finally {
      setChangingPassword(false);
    }
  }

  const NavList = ({ compact = false }: { compact?: boolean }) => (
    <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
      {visibleNavItems.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(item.href));
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            title={item.label}
            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold ${
              active
                ? "bg-[#0f3157] text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            } ${compact ? "justify-center" : ""}`}
          >
            <Icon size={18} className="shrink-0" />
            {compact ? null : <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <DashboardPermissionsProvider user={user}>
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden h-dvh max-h-dvh overflow-hidden border-r border-slate-200 bg-white xl:block ${
          collapsed ? "w-24" : "w-72"
        }`}
      >
        <div className="flex h-full min-h-0 flex-col">
          <div className="shrink-0 border-b border-slate-200 p-4">
            <div
              className={`flex items-center gap-3 ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <span className="">
                <img src="/login/bb-logo.png" alt="Brigade Logo" width={40} height={40} />
              </span>
              <div className={collapsed ? "hidden" : ""}>
                <p className="text-sm font-black uppercase leading-tight text-[#0f3157]">
                  Brigade Admin
                </p>
                <p className="text-xs font-medium text-slate-500">
                  Surulere Company
                </p>
              </div>
                <span >
                <img src="/login/gb-logo.png" alt="girls Brigade Logo" width={37} height={37} />
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCollapsed((current) => !current)}
              className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
              {collapsed ? null : "Collapse"}
            </button>
          </div>

          <NavList compact={collapsed} />

          <div className="shrink-0 border-t border-slate-200 p-3">
            <div className={`rounded-lg bg-slate-50 p-3 ${collapsed ? "hidden" : ""}`}>
              <p className="text-sm font-bold text-slate-950">{user.name}</p>
              <p className="mt-1 truncate text-xs text-slate-500">
                {user.email}
              </p>
              <p className="mt-2 inline-flex rounded-full bg-[#dfaa2b]/15 px-2.5 py-1 text-[11px] font-black uppercase text-[#8a6416]">
                {user.role}
              </p>
            </div>
            {canChangeOwnPassword && !collapsed ? (
              <button
                type="button"
                onClick={() => setPasswordOpen(true)}
                className="mt-3 flex min-h-10 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Change Password
              </button>
            ) : null}
            <button
              type="button"
              onClick={logout}
              className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              title="Sign Out"
            >
              <LogOut size={17} />
              {collapsed ? null : "Sign Out"}
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-950/45 xl:hidden">
          <aside className="flex h-full w-[min(19rem,86vw)] flex-col border-r border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f3157] text-xs font-black text-[#dfaa2b]">
                  BG
                </span>
                <div>
                  <p className="text-sm font-black uppercase text-[#0f3157]">
                    Brigade Admin
                  </p>
                  <p className="text-xs text-slate-500">{user.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <NavList />
            <div className="border-t border-slate-200 p-4">
              <p className="truncate text-sm font-bold text-slate-950">
                {user.name}
              </p>
              <p className="mt-1 truncate text-xs text-slate-500">{user.email}</p>
              {canChangeOwnPassword ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setPasswordOpen(true);
                  }}
                  className="mt-3 flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-bold text-slate-700"
                >
                  Change Password
                </button>
              ) : null}
              <button
                type="button"
                onClick={logout}
                className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-bold text-red-700"
              >
                <LogOut size={17} />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      <section className={sidebarWidth}>
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-3 py-3 xl:hidden">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <Link href="/" className="truncate font-black text-[#0f3157]">
              Brigade Admin
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-200 p-2 text-slate-600"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <div className="mx-auto w-full max-w-7xl p-3 sm:p-5 lg:p-8">
          {children}
        </div>
      </section>

      {passwordOpen ? (
        <div className="fixed inset-0 z-[75] grid place-items-center bg-slate-950/55 p-4">
          <form
            onSubmit={changePassword}
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <h2 className="text-lg font-black text-slate-950">
              Change Password
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Update the password for your own dashboard account.
            </p>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                Current password
                <input
                  type="password"
                  className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#dfaa2b]"
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      currentPassword: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label className="grid gap-1.5 text-sm font-bold text-slate-700">
                New password
                <input
                  type="password"
                  minLength={8}
                  className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#dfaa2b]"
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      newPassword: event.target.value,
                    }))
                  }
                  required
                />
              </label>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPasswordOpen(false)}
                className="min-h-11 rounded-lg border border-slate-200 px-4 text-sm font-black text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={changingPassword}
                className="min-h-11 rounded-lg bg-[#0f3157] px-4 text-sm font-black text-white disabled:opacity-60"
              >
                {changingPassword ? "Saving..." : "Save Password"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
    </DashboardPermissionsProvider>
  );
}
