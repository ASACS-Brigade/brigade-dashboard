"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { apiRequest, type Paginated } from "@/lib/api";
import type { Registration } from "@/lib/types";
import { useDashboardPermissions } from "./permissions";
import { useToast } from "./toast";
import {
  EmptyState,
  inputClass,
  PageHeader,
  StatusBadge,
} from "./ui";

const statuses = [
  "NEW",
  "REVIEWING",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
] as const;

export default function RegistrationsAdmin() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const { showToast } = useToast();
  const { isReadOnly } = useDashboardPermissions();

  async function loadData() {
    setLoading(true);
    const response = await apiRequest<Paginated<Registration>>(
      "/registrations?limit=100",
      { auth: true },
    );
    setRegistrations(response.items);
    setLoading(false);
  }

  useEffect(() => {
    loadData().catch(() => setLoading(false));
  }, []);

  async function updateStatus(id: string, status: Registration["status"]) {
    setNotice("");
    try {
      await apiRequest(`/registrations/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      });
      setNotice("Registration status updated.");
      showToast("Registration status updated.", "success");
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not update status.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Admissions"
        title="Registrations"
        description="Review membership interest forms and move each applicant through the approval workflow."
      />

      {notice ? (
        <p className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
          {notice}
        </p>
      ) : null}

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-black text-slate-950">
            Registration Queue
          </h2>
          <button
            type="button"
            onClick={() => loadData()}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Refresh registrations"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="space-y-4">
          {registrations.length === 0 ? (
            <EmptyState
              label={loading ? "Loading registrations..." : "No registrations found."}
            />
          ) : (
            registrations.map((registration) => (
              <article
                key={registration.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-black text-slate-950">
                        {registration.fullName}
                      </h3>
                      <StatusBadge status={registration.status} />
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      {registration.email} / {registration.phone}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Submitted {new Date(registration.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {isReadOnly ? null : (
                  <select
                    className={`${inputClass} min-w-40`}
                    value={registration.status}
                    onChange={(event) =>
                      updateStatus(
                        registration.id,
                        event.target.value as Registration["status"],
                      )
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
}
