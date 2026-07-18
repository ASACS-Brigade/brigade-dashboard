"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { apiRequest, type Paginated } from "@/lib/api";
import type { ContactMessage } from "@/lib/types";
import { useDashboardPermissions } from "./permissions";
import { useToast } from "./toast";
import {
  EmptyState,
  inputClass,
  PageHeader,
  StatusBadge,
} from "./ui";

const statuses = ["NEW", "READ", "REPLIED", "ARCHIVED"] as const;

export default function MessagesAdmin() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const { showToast } = useToast();
  const { isReadOnly } = useDashboardPermissions();

  async function loadData() {
    setLoading(true);
    const response = await apiRequest<Paginated<ContactMessage>>(
      "/contact/messages?limit=100",
      { auth: true },
    );
    setMessages(response.items);
    setLoading(false);
  }

  useEffect(() => {
    loadData().catch(() => setLoading(false));
  }, []);

  async function updateStatus(id: string, status: ContactMessage["status"]) {
    setNotice("");
    try {
      await apiRequest(`/contact/messages/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      });
      setNotice("Message status updated.");
      showToast("Message status updated.", "success");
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
        eyebrow="Inbox"
        title="Contact Messages"
        description="Review website messages sent from the public contact form and track follow-up status."
      />

      {notice ? (
        <p className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
          {notice}
        </p>
      ) : null}

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-black text-slate-950">Message Queue</h2>
          <button
            type="button"
            onClick={() => loadData()}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Refresh messages"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="space-y-4">
          {messages.length === 0 ? (
            <EmptyState label={loading ? "Loading messages..." : "No messages found."} />
          ) : (
            messages.map((message) => (
              <article
                key={message.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-black text-slate-950">
                        {message.subject}
                      </h3>
                      <StatusBadge status={message.status} />
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      {message.name} / {message.email}
                    </p>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                      {message.message}
                    </p>
                  </div>

                  {isReadOnly ? null : (
                  <select
                    className={`${inputClass} min-w-40`}
                    value={message.status}
                    onChange={(event) =>
                      updateStatus(
                        message.id,
                        event.target.value as ContactMessage["status"],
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
