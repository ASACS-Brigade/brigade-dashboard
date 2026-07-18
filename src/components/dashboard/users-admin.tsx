"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Trash2, UserPlus } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { AdminUser } from "@/lib/types";
import ConfirmDialog, { type ConfirmDialogState } from "./confirm-dialog";
import { useToast } from "./toast";
import {
  EmptyState,
  Field,
  inputClass,
  PageHeader,
  primaryButtonClass,
  StatusBadge,
} from "./ui";

const roles = ["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"] as const;

export default function UsersAdmin({ currentUser }: { currentUser: AdminUser }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "EDITOR",
  });
  const [confirmAction, setConfirmAction] = useState<ConfirmDialogState | null>(
    null,
  );
  const { showToast } = useToast();
  const canDeleteUsers = currentUser.role === "SUPER_ADMIN";

  async function loadData() {
    setLoading(true);
    const response = await apiRequest<AdminUser[]>("/users", { auth: true });
    setUsers(response);
    setLoading(false);
  }

  useEffect(() => {
    loadData().catch(() => setLoading(false));
  }, []);

  async function createUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    try {
      await apiRequest<AdminUser>("/users", {
        method: "POST",
        auth: true,
        body: JSON.stringify(form),
      });
      setNotice("Admin user created.");
      showToast("Admin user created.", "success");
      setForm({ name: "", email: "", password: "", role: "EDITOR" });
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not create user.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  async function updateUser(user: AdminUser, input: Partial<AdminUser>) {
    setNotice("");
    try {
      await apiRequest<AdminUser>(`/users/${user.id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(input),
      });
      setNotice("Admin user updated.");
      showToast("Admin user updated.", "success");
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not update user.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  async function deleteUser(user: AdminUser) {
    setNotice("");
    try {
      await apiRequest(`/users/${user.id}`, {
        method: "DELETE",
        auth: true,
      });
      setNotice("Admin user deleted.");
      showToast("Admin user deleted.", "success");
      await loadData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not delete user.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Access"
        title="Admin Users"
        description="Create dashboard users and manage roles for content editors and administrators."
      />

      {notice ? (
        <p className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
          {notice}
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <form
          onSubmit={createUser}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-black">New Admin User</h2>
            <UserPlus size={20} className="text-[#dfaa2b]" />
          </div>
          <div className="grid gap-4">
            <Field label="Name">
              <input
                className={inputClass}
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                required
              />
            </Field>
            <Field label="Email">
              <input
                className={inputClass}
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                required
              />
            </Field>
            <Field label="Password">
              <input
                className={inputClass}
                type="password"
                minLength={8}
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Role">
              <select
                className={inputClass}
                value={form.role}
                onChange={(event) =>
                  setForm((current) => ({ ...current, role: event.target.value }))
                }
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <button type="submit" className={`${primaryButtonClass} mt-5 w-full`}>
            Create User
          </button>
        </form>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-black text-slate-950">Users</h2>
            <button
              type="button"
              onClick={() => loadData()}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Refresh users"
            >
              <RefreshCw size={17} />
            </button>
          </div>
          <div className="space-y-3">
            {users.length === 0 ? (
              <EmptyState label={loading ? "Loading users..." : "No users found."} />
            ) : (
              users.map((user) => (
                <article key={user.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="grid gap-4 lg:grid-cols-[1fr_180px_140px_auto] lg:items-center">
                    <div>
                      <p className="font-black text-slate-950">{user.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                    </div>
                    <select
                      className={inputClass}
                      value={user.role}
                      onChange={(event) =>
                        updateUser(user, { role: event.target.value })
                      }
                    >
                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => updateUser(user, { active: !user.active })}
                      className="flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-black text-slate-700 hover:bg-slate-50"
                    >
                      <StatusBadge status={user.active ? "ACTIVE" : "INACTIVE"} />
                    </button>
                    {canDeleteUsers ? (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: `Delete ${user.name}?`,
                            body:
                              user.id === currentUser.id
                                ? "This is your current account. Deleting it may immediately remove your own dashboard access."
                                : "This user will lose dashboard access. Articles and events they authored will remain, but without that author attached.",
                            confirmLabel: "Delete User",
                            tone: "danger",
                            onConfirm: () => deleteUser(user),
                          })
                        }
                        className="flex min-h-11 items-center justify-center rounded-lg border border-red-200 px-3 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${user.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    ) : null}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
      <ConfirmDialog
        action={confirmAction}
        onClose={() => setConfirmAction(null)}
      />
    </>
  );
}
