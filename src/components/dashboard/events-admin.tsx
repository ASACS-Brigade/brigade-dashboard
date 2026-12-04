"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  Clock3,
  Eye,
  ImageOff,
  MapPin,
  Pencil,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { apiRequest, createSlug, type Paginated } from "@/lib/api";
import type { EventItem, GalleryAlbum } from "@/lib/types";
import ConfirmDialog, { type ConfirmDialogState } from "./confirm-dialog";
import ImageUploadField from "./image-upload-field";
import VideoUploadField from "./video-upload-field";
import { useDashboardPermissions } from "./permissions";
import PreviewModal from "./preview-modal";
import { useToast } from "./toast";
import {
  EmptyState,
  DashboardTabs,
  Field,
  inputClass,
  PageHeader,
  primaryButtonClass,
  StatusBadge,
  textareaClass,
} from "./ui";

const initialForm = {
  title: "",
  slug: "",
  description: "",
  content: "",
  startsAt: "",
  endsAt: "",
  deadlineAt: "",
  time: "",
  location: "",
  coverImageUrl: "",
  galleryImageUrls: "",
  videoUrl: "",
  galleryAlbumId: "",
  status: "DRAFT",
  featured: false,
};

function toLocalDateTimeValue(value: string) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function EventsAdmin() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [dateError, setDateError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [eventPage, setEventPage] = useState(1);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"write" | "library">("write");
  const [confirmAction, setConfirmAction] = useState<ConfirmDialogState | null>(
    null,
  );
  const { showToast } = useToast();
  const { canManageEvents, isReadOnly } = useDashboardPermissions();

  async function loadData() {
    setLoading(true);
    const [response, albumResponse] = await Promise.all([
      apiRequest<Paginated<EventItem>>("/events/admin/all?limit=100", { auth: true }),
      apiRequest<Paginated<GalleryAlbum>>("/gallery/albums?limit=100"),
    ]);
    setEvents(response.items);
    setAlbums(albumResponse.items);
    setLoading(false);
  }

  useEffect(() => {
    loadData().catch(() => setLoading(false));
  }, []);

  async function saveEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setDateError("");

    const startsAtDate = new Date(form.startsAt);
    if (!form.startsAt || Number.isNaN(startsAtDate.getTime())) {
      const message = "Choose a valid event date and time.";
      setDateError(message);
      showToast(message, "error");
      return;
    }

    setSaving(true);

    try {
      await apiRequest<EventItem>(editingId ? `/events/${editingId}` : "/events", {
        method: editingId ? "PATCH" : "POST",
        auth: true,
        body: JSON.stringify({
          title: form.title,
          slug: form.slug || createSlug(form.title),
          description: form.description,
          content: form.content || form.description,
          startsAt: startsAtDate.toISOString(),
          endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : undefined,
          deadlineAt: form.deadlineAt ? new Date(form.deadlineAt).toISOString() : undefined,
          time: form.time || undefined,
          location: form.location,
          coverImageUrl: form.coverImageUrl || undefined,
          videoUrl: form.videoUrl || undefined,
          galleryAlbumId: form.galleryAlbumId || undefined,
          featured: form.featured,
          status: form.status,
          galleryImageUrls: form.galleryImageUrls
            .split("\n")
            .map((url) => url.trim())
            .filter(Boolean),
        }),
      });
      setNotice(editingId ? "Event updated successfully." : "Event created successfully.");
      showToast(
        editingId ? "Event updated successfully." : "Event created successfully.",
        "success",
      );
      setForm(initialForm);
      setEditingId(null);
      await loadData();
      setActiveTab("library");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save event.";
      setNotice(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  function editEvent(item: EventItem) {
    const localDate = new Date(item.startsAt);
    localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      description: item.description,
      content: item.content ?? "",
      startsAt: localDate.toISOString().slice(0, 16),
      endsAt: item.endsAt ? toLocalDateTimeValue(item.endsAt) : "",
      deadlineAt: item.deadlineAt ? toLocalDateTimeValue(item.deadlineAt) : "",
      time: item.time ?? "",
      location: item.location,
      coverImageUrl: item.coverImageUrl ?? "",
      galleryImageUrls: item.galleryImageUrls?.join("\n") ?? "",
      videoUrl: item.videoUrl ?? "",
      galleryAlbumId: item.galleryAlbumId ?? item.galleryAlbum?.id ?? "",
      status: item.status,
      featured: item.featured,
    });
    setNotice("");
    setDateError("");
    setEditModalOpen(true);
    setActiveTab("library");
  }

  async function deleteEvent(item: EventItem) {
    try {
      await apiRequest(`/events/${item.id}`, { method: "DELETE", auth: true });
      setNotice("Event deleted.");
      showToast("Event deleted.", "success");
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not delete event.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initialForm);
    setNotice("");
    setDateError("");
    setEditModalOpen(false);
  }

  const eventPageSize = 6;
  const eventTotalPages = Math.max(1, Math.ceil(events.length / eventPageSize));
  const paginatedEvents = events.slice(
    (Math.min(eventPage, eventTotalPages) - 1) * eventPageSize,
    Math.min(eventPage, eventTotalPages) * eventPageSize,
  );
  const previewDate = form.startsAt ? new Date(form.startsAt) : null;
  const validPreviewDate =
    previewDate && !Number.isNaN(previewDate.getTime()) ? previewDate : null;
  const previewParagraphs = (form.content || form.description || "Event content preview.")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow="Calendar"
        title="Events"
        description="Create programmes, reports and featured events that appear on the public website."
      />

      <DashboardTabs
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          ...(canManageEvents
            ? [{ value: "write" as const, label: "Build Event" }]
            : []),
          { value: "library", label: "Event Library" },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        {canManageEvents ? (
        <div className={`space-y-6 ${activeTab === "write" && !editModalOpen ? "block" : "hidden"} ${editModalOpen ? "xl:hidden" : "xl:block"}`}>
          <form
            onSubmit={saveEvent}
            className="max-h-[calc(100vh-180px)] overflow-y-auto rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
          >
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-black text-slate-950">
              New Event
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg border border-slate-200 p-2 text-slate-600"
                aria-label="Cancel edit"
              >
                <X size={17} />
              </button>
            ) : (
              <CalendarPlus size={20} className="text-[#dfaa2b]" />
            )}
          </div>

          <div className="grid gap-4">
            <Field label="Title">
              <input
                className={inputClass}
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                    slug: createSlug(event.target.value),
                  }))
                }
                required
              />
            </Field>
            <Field label="Slug">
              <input
                className={inputClass}
                value={form.slug}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                required
              />
            </Field>
            <Field label="Description">
              <textarea
                className={textareaClass}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Full content">
              <textarea
                className={`${textareaClass} w-full min-w-0 resize-y wrap-anywhere`}
                wrap="soft"
                value={form.content}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    content: event.target.value,
                  }))
                }
              />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Start date and time">
                <input
                  className={`${inputClass} w-full min-w-0`}
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(event) => {
                    setDateError("");
                    setForm((current) => ({
                      ...current,
                      startsAt: event.target.value,
                    }));
                  }}
                  required
                />
                {dateError ? (
                  <span className="text-xs font-bold text-red-600">
                    {dateError}
                  </span>
                ) : null}
              </Field>
              <Field label="End date and time">
                <input
                  className={`${inputClass} w-full min-w-0`}
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, endsAt: event.target.value }))
                  }
                />
              </Field>
              <Field label="Registration deadline">
                <input
                  className={`${inputClass} w-full min-w-0`}
                  type="datetime-local"
                  value={form.deadlineAt}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, deadlineAt: event.target.value }))
                  }
                />
              </Field>
              <Field label="Display time">
                <input
                  className={`${inputClass} w-full min-w-0`}
                  value={form.time}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, time: event.target.value }))
                  }
                  placeholder="10:00 AM"
                  maxLength={24}
                />
              </Field>
            </div>
            <Field label="Location">
              <input
                className={inputClass}
                value={form.location}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    location: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <ImageUploadField
              label="Cover image"
              value={form.coverImageUrl}
              onChange={(url) =>
                  setForm((current) => ({
                    ...current,
                    coverImageUrl: url,
                  }))
                }
            />
            <VideoUploadField
              label="Event video"
              value={form.videoUrl}
              onChange={(url) =>
                setForm((current) => ({
                  ...current,
                  videoUrl: url,
                }))
              }
            />
            <Field label="Gallery album for event images">
              <select
                className={inputClass}
                value={form.galleryAlbumId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    galleryAlbumId: event.target.value,
                  }))
                }
              >
                <option value="">Do not add to gallery yet</option>
                {albums.map((album) => (
                  <option key={album.id} value={album.id}>
                    {album.category?.name ? `${album.category.name} / ` : ""}{album.title}
                  </option>
                ))}
              </select>
              <span className="text-xs font-semibold text-slate-500">
                Select an album so event images also appear on the public gallery/all page.
              </span>
            </Field>
            <Field label="Gallery image URLs">
              <textarea
                className={textareaClass}
                value={form.galleryImageUrls}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    galleryImageUrls: event.target.value,
                  }))
                }
                placeholder="One ImageKit URL per line"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <select
                  className={inputClass}
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </Field>
              <label className="flex items-center gap-3 self-end rounded-lg border border-slate-200 p-3 text-sm font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      featured: event.target.checked,
                    }))
                  }
                />
                Featured
              </label>
            </div>
          </div>

          {notice ? (
            <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600">
              {notice}
            </p>
          ) : null}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              <Eye size={17} />
              Preview
            </button>
            <button
              type="submit"
              disabled={saving}
              className={primaryButtonClass}
            >
              {saving ? "Saving..." : editingId ? "Update Event" : "Create Event"}
            </button>
          </div>
          </form>

          <section className="max-h-[calc(100vh-180px)] overflow-y-auto rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0f3157]">
                <CalendarDays size={21} />
              </span>
              <div>
                <h2 className="text-lg font-black text-slate-950">
                  Event Preview
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Open a responsive preview of the event before publishing it to the public website.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className={`${primaryButtonClass} mt-4 w-full`}
            >
              <Eye size={17} />
              Open Preview
            </button>
          </section>
        </div>
        ) : null}

        <section className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "library" || isReadOnly ? "block" : "hidden"} xl:block`}>
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-black text-slate-950">
              Event Library
            </h2>
            <button
              type="button"
              onClick={() => loadData()}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Refresh events"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          <div className="space-y-3">
            {events.length === 0 ? (
              <EmptyState label={loading ? "Loading events..." : "No events found."} />
            ) : (
              paginatedEvents.map((item) => (
                <article
                  key={item.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-base font-black text-slate-950">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {new Date(item.startsAt).toLocaleString()} / {item.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      {canManageEvents ? (
                      <button
                        type="button"
                        onClick={() => editEvent(item)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Pencil size={16} />
                      </button>
                      ) : null}
                      {canManageEvents ? (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: `Delete ${item.title}?`,
                            body:
                              "This event will be removed from the dashboard and public website.",
                            confirmLabel: "Delete",
                            tone: "danger",
                            onConfirm: () => deleteEvent(item),
                          })
                        }
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 size={16} />
                      </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
            {eventTotalPages > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm font-bold text-slate-600">
                <span>
                  Page {Math.min(eventPage, eventTotalPages)} of {eventTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEventPage((page) => Math.max(1, page - 1))}
                    disabled={eventPage <= 1}
                    className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setEventPage((page) => Math.min(eventTotalPages, page + 1))}
                    disabled={eventPage >= eventTotalPages}
                    className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
        </section>
      </div>

      <PreviewModal
        open={editModalOpen}
        title={form.title ? `Edit ${form.title}` : "Edit Event"}
        onClose={cancelEdit}
      >
        <form onSubmit={saveEvent} className="grid max-h-[78vh] gap-4 overflow-y-auto bg-white p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title">
              <input
                className={inputClass}
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                    slug: createSlug(event.target.value),
                  }))
                }
                required
              />
            </Field>
            <Field label="Slug">
              <input
                className={inputClass}
                value={form.slug}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                required
              />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              className={textareaClass}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              required
            />
          </Field>
          <Field label="Full content">
            <textarea
              className={`${textareaClass} w-full min-w-0 resize-y wrap-anywhere`}
              wrap="soft"
              value={form.content}
              onChange={(event) =>
                setForm((current) => ({ ...current, content: event.target.value }))
              }
            />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Start date and time">
              <input
                className={`${inputClass} w-full min-w-0`}
                type="datetime-local"
                value={form.startsAt}
                onChange={(event) => {
                  setDateError("");
                  setForm((current) => ({ ...current, startsAt: event.target.value }));
                }}
                required
              />
              {dateError ? <span className="text-xs font-bold text-red-600">{dateError}</span> : null}
            </Field>
            <Field label="End date and time">
              <input
                className={`${inputClass} w-full min-w-0`}
                type="datetime-local"
                value={form.endsAt}
                onChange={(event) =>
                  setForm((current) => ({ ...current, endsAt: event.target.value }))
                }
              />
            </Field>
            <Field label="Registration deadline">
              <input
                className={`${inputClass} w-full min-w-0`}
                type="datetime-local"
                value={form.deadlineAt}
                onChange={(event) =>
                  setForm((current) => ({ ...current, deadlineAt: event.target.value }))
                }
              />
            </Field>
            <Field label="Display time">
              <input
                className={`${inputClass} w-full min-w-0`}
                value={form.time}
                onChange={(event) =>
                  setForm((current) => ({ ...current, time: event.target.value }))
                }
                placeholder="10:00 AM"
                maxLength={24}
              />
            </Field>
          </div>
          <Field label="Location">
            <input
              className={inputClass}
              value={form.location}
              onChange={(event) =>
                setForm((current) => ({ ...current, location: event.target.value }))
              }
              required
            />
          </Field>
          <ImageUploadField
            label="Cover image"
            value={form.coverImageUrl}
            onChange={(url) => setForm((current) => ({ ...current, coverImageUrl: url }))}
          />
          <VideoUploadField
            label="Event video"
            value={form.videoUrl}
            onChange={(url) => setForm((current) => ({ ...current, videoUrl: url }))}
          />
          <Field label="Gallery album for event images">
            <select
              className={inputClass}
              value={form.galleryAlbumId}
              onChange={(event) =>
                setForm((current) => ({ ...current, galleryAlbumId: event.target.value }))
              }
            >
              <option value="">Do not add to gallery yet</option>
              {albums.map((album) => (
                <option key={album.id} value={album.id}>
                  {album.category?.name ? `${album.category.name} / ` : ""}{album.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Gallery image URLs">
            <textarea
              className={textareaClass}
              value={form.galleryImageUrls}
              onChange={(event) =>
                setForm((current) => ({ ...current, galleryImageUrls: event.target.value }))
              }
              placeholder="One ImageKit URL per line"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Status">
              <select
                className={inputClass}
                value={form.status}
                onChange={(event) =>
                  setForm((current) => ({ ...current, status: event.target.value }))
                }
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </Field>
            <label className="flex items-center gap-3 self-end rounded-lg border border-slate-200 p-3 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) =>
                  setForm((current) => ({ ...current, featured: event.target.checked }))
                }
              />
              Featured
            </label>
          </div>
          <button type="submit" disabled={saving} className={primaryButtonClass}>
            {saving ? "Saving..." : "Update Event"}
          </button>
        </form>
      </PreviewModal>
      <PreviewModal
        open={previewOpen}
        title={form.title || "Event Preview"}
        onClose={() => setPreviewOpen(false)}
      >
        <article className="w-full min-w-0 wrap-anywhere bg-white">
          <div className="relative min-h-[280px] bg-[#0f3157] text-white sm:min-h-[380px]">
            {form.coverImageUrl ? (
              <img
                src={form.coverImageUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-40"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[#12375f] text-white/30">
                <ImageOff size={82} />
              </div>
            )}
            <div className="absolute inset-0 bg-[#0f3157]/70" />
            <div className="relative z-10 flex min-h-[280px] flex-col justify-end p-5 sm:min-h-[380px] sm:p-8">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#dfaa2b]">
                {form.status}
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
                {form.title || "Event title preview"}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
                {form.description || "Event description preview."}
              </p>
            </div>
          </div>
          <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
            <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm font-bold text-slate-700 sm:grid-cols-3">
              <span className="flex min-w-0 items-center gap-2">
                <CalendarDays size={16} className="shrink-0 text-[#b18422]" />
                <span className="min-w-0">
                  {validPreviewDate
                    ? validPreviewDate.toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Date not set"}
                </span>
              </span>
              <span className="flex min-w-0 items-center gap-2">
                <Clock3 size={16} className="shrink-0 text-[#b18422]" />
                <span className="min-w-0">
                  {form.time ||
                    (validPreviewDate
                      ? validPreviewDate.toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })
                      : "Time not set")}
                </span>
              </span>
              <span className="flex min-w-0 items-center gap-2">
                <MapPin size={16} className="shrink-0 text-[#b18422]" />
                <span className="min-w-0">{form.location || "Location not set"}</span>
              </span>
            </div>

            {form.videoUrl ? (
              <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-black">
                <video src={form.videoUrl} controls preload="metadata" className="aspect-video w-full" />
              </div>
            ) : null}
            <div className="mt-8 min-w-0 space-y-5 text-base leading-8 text-slate-700">
              {previewParagraphs.map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
          </div>
        </article>
      </PreviewModal>
      <ConfirmDialog
        action={confirmAction}
        onClose={() => setConfirmAction(null)}
      />
    </>
  );
}





