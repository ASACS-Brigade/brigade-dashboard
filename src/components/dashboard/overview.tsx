"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  FileText,
  Images,
  Inbox,
  UserRoundCheck,
} from "lucide-react";
import { apiRequest, type Paginated } from "@/lib/api";
import type {
  Article,
  ContactMessage,
  EventItem,
  GalleryCategory,
  Registration,
} from "@/lib/types";
import { EmptyState, PageHeader, StatCard, StatusBadge } from "./ui";

type DashboardData = {
  articles: Paginated<Article> | null;
  events: Paginated<EventItem> | null;
  categories: GalleryCategory[];
  messages: Paginated<ContactMessage> | null;
  registrations: Paginated<Registration> | null;
};

export default function Overview() {
  const [data, setData] = useState<DashboardData>({
    articles: null,
    events: null,
    categories: [],
    messages: null,
    registrations: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<Paginated<Article>>("/articles?limit=5"),
      apiRequest<Paginated<EventItem>>("/events?limit=5"),
      apiRequest<GalleryCategory[]>("/gallery/categories"),
      apiRequest<Paginated<ContactMessage>>("/contact/messages?limit=5", {
        auth: true,
      }),
      apiRequest<Paginated<Registration>>("/registrations?limit=5", {
        auth: true,
      }),
    ])
      .then(([articles, events, categories, messages, registrations]) => {
        setData({ articles, events, categories, messages, registrations });
      })
      .finally(() => setLoading(false));
  }, []);

  const recentMessages = data.messages?.items ?? [];
  const recentRegistrations = data.registrations?.items ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title="Website Operations"
        description="Track published content, review new submissions and keep the public website current."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Articles"
          value={data.articles?.meta.total ?? (loading ? "..." : 0)}
          icon={FileText}
        />
        <StatCard
          label="Events"
          value={data.events?.meta.total ?? (loading ? "..." : 0)}
          icon={CalendarDays}
          tone="gold"
        />
        <StatCard
          label="Gallery Categories"
          value={data.categories.length || (loading ? "..." : 0)}
          icon={Images}
          tone="green"
        />
        <StatCard
          label="Messages"
          value={data.messages?.meta.total ?? (loading ? "..." : 0)}
          icon={Inbox}
        />
        <StatCard
          label="Registrations"
          value={data.registrations?.meta.total ?? (loading ? "..." : 0)}
          icon={UserRoundCheck}
          tone="gold"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">
            Recent Contact Messages
          </h2>
          <div className="mt-4 space-y-3">
            {recentMessages.length === 0 ? (
              <EmptyState label={loading ? "Loading messages..." : "No messages yet."} />
            ) : (
              recentMessages.map((message) => (
                <div
                  key={message.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold text-slate-950">{message.name}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {message.subject}
                      </p>
                    </div>
                    <StatusBadge status={message.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">
            Recent Registrations
          </h2>
          <div className="mt-4 space-y-3">
            {recentRegistrations.length === 0 ? (
              <EmptyState
                label={loading ? "Loading registrations..." : "No registrations yet."}
              />
            ) : (
              recentRegistrations.map((registration) => (
                <div
                  key={registration.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold text-slate-950">
                        {registration.fullName}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {registration.email}
                      </p>
                    </div>
                    <StatusBadge status={registration.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
