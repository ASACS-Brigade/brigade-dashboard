"use client";

import { useEffect, useMemo, useState } from "react";
import { FolderPlus, ImagePlus, Pencil, RefreshCw, Trash2, X } from "lucide-react";
import { apiRequest, createSlug, type Paginated } from "@/lib/api";
import type { GalleryAlbum, GalleryCategory } from "@/lib/types";
import ConfirmDialog, { type ConfirmDialogState } from "./confirm-dialog";
import ImageUploadField from "./image-upload-field";
import PreviewModal from "./preview-modal";
import { useDashboardPermissions } from "./permissions";
import { useToast } from "./toast";
import {
  EmptyState,
  DashboardTabs,
  Field,
  inputClass,
  PageHeader,
  primaryButtonClass,
  textareaClass,
} from "./ui";

export default function GalleryAdmin() {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [notice, setNotice] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [activeAlbum, setActiveAlbum] = useState<GalleryAlbum | null>(null);
  const [activeTab, setActiveTab] = useState<
    "category" | "album" | "image" | "manage"
  >("category");
  const [confirmAction, setConfirmAction] = useState<ConfirmDialogState | null>(
    null,
  );
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingAlbum, setSavingAlbum] = useState(false);
  const [savingImage, setSavingImage] = useState(false);
  const [movingImageId, setMovingImageId] = useState<string | null>(null);
  const [categoryEditOpen, setCategoryEditOpen] = useState(false);
  const [categoryEditForm, setCategoryEditForm] = useState({
    id: "",
    name: "",
    slug: "",
    description: "",
    overviewTitle: "",
    overviewBody: "",
    coverImageUrl: "",
  });
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
    overviewTitle: "",
    overviewBody: "",
    coverImageUrl: "",
  });
  const [albumForm, setAlbumForm] = useState({
    title: "",
    slug: "",
    categoryId: "",
    description: "",
    year: "",
    coverImageUrl: "",
  });
  const [imageForm, setImageForm] = useState({
    albumId: "",
    url: "",
    alt: "",
    caption: "",
  });
  const { showToast } = useToast();
  const { canWriteContent, isReadOnly } = useDashboardPermissions();

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === albumForm.categoryId),
    [albumForm.categoryId, categories],
  );

  async function loadData() {
    const [categoryResponse, albumResponse] = await Promise.all([
      apiRequest<GalleryCategory[]>("/gallery/categories"),
      apiRequest<Paginated<GalleryAlbum>>("/gallery/albums?limit=100"),
    ]);
    setCategories(categoryResponse);
    setAlbums(albumResponse.items);
    setAlbumForm((current) => ({
      ...current,
      categoryId: current.categoryId || categoryResponse[0]?.id || "",
    }));
    setImageForm((current) => ({
      ...current,
      albumId: current.albumId || albumResponse.items[0]?.id || "",
    }));
  }

  useEffect(() => {
    loadData().catch(() => undefined);
  }, []);

  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    setSavingCategory(true);
    try {
      await apiRequest<GalleryCategory>(
        editingCategoryId
          ? `/gallery/categories/${editingCategoryId}`
          : "/gallery/categories",
        {
        method: editingCategoryId ? "PATCH" : "POST",
        auth: true,
        body: JSON.stringify({
          name: categoryForm.name,
          slug: categoryForm.slug || createSlug(categoryForm.name),
          description: categoryForm.description || undefined,
          overviewTitle: categoryForm.overviewTitle || undefined,
          overviewBody: categoryForm.overviewBody || undefined,
          coverImageUrl: categoryForm.coverImageUrl || undefined,
        }),
        },
      );
      setNotice(editingCategoryId ? "Gallery category updated." : "Gallery category created.");
      showToast(
        editingCategoryId ? "Gallery category updated." : "Gallery category created.",
        "success",
      );
      setEditingCategoryId(null);
      setCategoryForm({ name: "", slug: "", description: "", overviewTitle: "", overviewBody: "", coverImageUrl: "" });
      await loadData();
      setActiveTab("manage");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save category.";
      setNotice(message);
      showToast(message, "error");
    } finally {
      setSavingCategory(false);
    }
  }

  async function createAlbum(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    setSavingAlbum(true);
    try {
      await apiRequest<GalleryAlbum>(
        editingAlbumId ? `/gallery/albums/${editingAlbumId}` : "/gallery/albums",
        {
        method: editingAlbumId ? "PATCH" : "POST",
        auth: true,
        body: JSON.stringify({
          title: albumForm.title,
          slug: albumForm.slug || createSlug(albumForm.title),
          categoryId: albumForm.categoryId,
          description: albumForm.description || undefined,
          year: albumForm.year ? Number(albumForm.year) : undefined,
          coverImageUrl: albumForm.coverImageUrl || undefined,
        }),
        },
      );
      setNotice(editingAlbumId ? "Gallery album updated." : "Gallery album created.");
      showToast(
        editingAlbumId ? "Gallery album updated." : "Gallery album created.",
        "success",
      );
      setEditingAlbumId(null);
      setAlbumForm({
        title: "",
        slug: "",
        categoryId: categories[0]?.id || "",
        description: "",
        year: "",
        coverImageUrl: "",
      });
      await loadData();
      setActiveTab("manage");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save album.";
      setNotice(message);
      showToast(message, "error");
    } finally {
      setSavingAlbum(false);
    }
  }

  async function createImage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    setSavingImage(true);
    try {
      await apiRequest("/gallery/images", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          albumId: imageForm.albumId,
          url: imageForm.url,
          alt: imageForm.alt || undefined,
          caption: imageForm.caption || undefined,
        }),
      });
      setNotice("Gallery image added.");
      showToast("Gallery image added.", "success");
      setImageForm({
        albumId: albums[0]?.id || "",
        url: "",
        alt: "",
        caption: "",
      });
      await loadData();
      if (imageForm.albumId) await loadAlbum(imageForm.albumId);
      setActiveTab("manage");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save image.";
      setNotice(message);
      showToast(message, "error");
    } finally {
      setSavingImage(false);
    }
  }

  async function loadAlbum(slugOrId: string) {
    const album = albums.find((item) => item.id === slugOrId || item.slug === slugOrId);
    if (!album) return;
    const detail = await apiRequest<GalleryAlbum>(`/gallery/albums/${album.slug}`);
    setActiveAlbum(detail);
  }

  function editCategory(category: GalleryCategory) {
    setCategoryEditForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      overviewTitle: category.overviewTitle ?? "",
      overviewBody: category.overviewBody ?? "",
      coverImageUrl: category.coverImageUrl ?? "",
    });
    setCategoryEditOpen(true);
  }

  function editAlbum(album: GalleryAlbum) {
    setEditingAlbumId(album.id);
    setAlbumForm({
      title: album.title,
      slug: album.slug,
      categoryId: album.category?.id ?? categories[0]?.id ?? "",
      description: album.description ?? "",
      year: album.year?.toString() ?? "",
      coverImageUrl: album.coverImageUrl ?? "",
    });
  }


  async function updateCategoryFromModal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryEditForm.id) return;
    setSavingCategory(true);
    setNotice("");

    try {
      await apiRequest<GalleryCategory>(`/gallery/categories/${categoryEditForm.id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name: categoryEditForm.name,
          slug: categoryEditForm.slug || createSlug(categoryEditForm.name),
          description: categoryEditForm.description || undefined,
          overviewTitle: categoryEditForm.overviewTitle || undefined,
          overviewBody: categoryEditForm.overviewBody || undefined,
          coverImageUrl: categoryEditForm.coverImageUrl || undefined,
        }),
      });
      setCategoryEditOpen(false);
      showToast("Gallery category updated.", "success");
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not update category.";
      setNotice(message);
      showToast(message, "error");
    } finally {
      setSavingCategory(false);
    }
  }

  async function moveImageToAlbum(imageId: string, albumId: string) {
    setMovingImageId(imageId);
    setNotice("");

    try {
      await apiRequest(`/gallery/images/${imageId}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ albumId }),
      });
      showToast("Image moved to selected album.", "success");
      if (activeAlbum) await loadAlbum(activeAlbum.id);
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not move image.";
      setNotice(message);
      showToast(message, "error");
    } finally {
      setMovingImageId(null);
    }
  }
  async function deleteCategory(category: GalleryCategory) {
    try {
      await apiRequest(`/gallery/categories/${category.id}`, {
        method: "DELETE",
        auth: true,
      });
      setNotice("Gallery category deleted.");
      showToast("Gallery category deleted.", "success");
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not delete category.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  async function deleteAlbum(album: GalleryAlbum) {
    try {
      await apiRequest(`/gallery/albums/${album.id}`, {
        method: "DELETE",
        auth: true,
      });
      setNotice("Gallery album deleted.");
      showToast("Gallery album deleted.", "success");
      setActiveAlbum(null);
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not delete album.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  async function deleteImage(id: string) {
    try {
      await apiRequest(`/gallery/images/${id}`, { method: "DELETE", auth: true });
      setNotice("Gallery image deleted.");
      showToast("Gallery image deleted.", "success");
      if (activeAlbum) await loadAlbum(activeAlbum.id);
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not delete image.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  function cancelCategoryEdit() {
    setEditingCategoryId(null);
    setCategoryForm({ name: "", slug: "", description: "", overviewTitle: "", overviewBody: "", coverImageUrl: "" });
  }

  function cancelAlbumEdit() {
    setEditingAlbumId(null);
    setAlbumForm({
      title: "",
      slug: "",
      categoryId: categories[0]?.id || "",
      description: "",
      year: "",
      coverImageUrl: "",
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="Media"
        title="Gallery"
        description="Create categories, albums and ImageKit photo records for the public gallery pages."
      />

      {notice ? (
        <p className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
          {notice}
        </p>
      ) : null}

      <DashboardTabs
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          ...(canWriteContent
            ? [
                { value: "category" as const, label: "Category" },
                { value: "album" as const, label: "Album" },
                { value: "image" as const, label: "Image" },
              ]
            : []),
          { value: "manage", label: "Manage" },
        ]}
      />

      {canWriteContent ? (
      <div className="grid gap-6 xl:grid-cols-3">
        <form
          onSubmit={createCategory}
          className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "category" ? "block" : "hidden"} xl:block`}
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-black">
              {editingCategoryId ? "Edit Category" : "New Category"}
            </h2>
            {editingCategoryId ? (
              <button type="button" onClick={cancelCategoryEdit} className="rounded-lg border border-slate-200 p-2 text-slate-600" aria-label="Cancel category edit">
                <X size={17} />
              </button>
            ) : (
              <FolderPlus size={20} className="text-[#dfaa2b]" />
            )}
          </div>
          <div className="grid gap-4">
            <Field label="Name">
              <input
                className={inputClass}
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    name: event.target.value,
                    slug: createSlug(event.target.value),
                  }))
                }
                required
              />
            </Field>
            <Field label="Slug">
              <input
                className={inputClass}
                value={categoryForm.slug}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    slug: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Description">
              <textarea
                className={textareaClass}
                value={categoryForm.description}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Overview title">
              <input
                className={inputClass}
                value={categoryForm.overviewTitle}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    overviewTitle: event.target.value,
                  }))
                }
                placeholder="What This Gallery Is About"
              />
            </Field>
            <Field label="Overview body">
              <textarea
                className={textareaClass}
                value={categoryForm.overviewBody}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    overviewBody: event.target.value,
                  }))
                }
                placeholder="Public summary shown on the gallery category page."
              />
            </Field>
            <ImageUploadField
              label="Cover image"
              value={categoryForm.coverImageUrl}
              onChange={(url) =>
                  setCategoryForm((current) => ({
                    ...current,
                    coverImageUrl: url,
                  }))
                }
            />
          </div>
          <button className={`${primaryButtonClass} mt-5 w-full`} disabled={savingCategory} type="submit">
            {savingCategory ? "Saving..." : editingCategoryId ? "Update Category" : "Create Category"}
          </button>
        </form>

        <form
          onSubmit={createAlbum}
          className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "album" ? "block" : "hidden"} xl:block`}
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-black">
              {editingAlbumId ? "Edit Album" : "New Album"}
            </h2>
            {editingAlbumId ? (
              <button type="button" onClick={cancelAlbumEdit} className="rounded-lg border border-slate-200 p-2 text-slate-600" aria-label="Cancel album edit">
                <X size={17} />
              </button>
            ) : (
              <FolderPlus size={20} className="text-[#dfaa2b]" />
            )}
          </div>
          <div className="grid gap-4">
            <Field label="Title">
              <input
                className={inputClass}
                value={albumForm.title}
                onChange={(event) =>
                  setAlbumForm((current) => ({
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
                value={albumForm.slug}
                onChange={(event) =>
                  setAlbumForm((current) => ({
                    ...current,
                    slug: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Category">
              <select
                className={inputClass}
                value={albumForm.categoryId}
                onChange={(event) =>
                  setAlbumForm((current) => ({
                    ...current,
                    categoryId: event.target.value,
                  }))
                }
                required
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Year">
              <input
                className={inputClass}
                value={albumForm.year}
                onChange={(event) =>
                  setAlbumForm((current) => ({
                    ...current,
                    year: event.target.value,
                  }))
                }
                inputMode="numeric"
                placeholder="2026"
              />
            </Field>
            <Field label="Description">
              <textarea
                className={textareaClass}
                value={albumForm.description}
                onChange={(event) =>
                  setAlbumForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
            </Field>
            <ImageUploadField
              label="Cover image"
              value={albumForm.coverImageUrl}
              onChange={(url) =>
                  setAlbumForm((current) => ({
                    ...current,
                    coverImageUrl: url,
                  }))
                }
            />
          </div>
          <button
            className={`${primaryButtonClass} mt-5 w-full`}
            disabled={savingAlbum || !selectedCategory}
            type="submit"
          >
            {savingAlbum ? "Saving..." : editingAlbumId ? "Update Album" : "Create Album"}
          </button>
        </form>

        <form
          onSubmit={createImage}
          className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "image" ? "block" : "hidden"} xl:block`}
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-black">Add Image</h2>
            <ImagePlus size={20} className="text-[#dfaa2b]" />
          </div>
          <div className="grid gap-4">
            <Field label="Album">
              <select
                className={inputClass}
                value={imageForm.albumId}
                onChange={(event) =>
                  setImageForm((current) => ({
                    ...current,
                    albumId: event.target.value,
                  }))
                }
                required
              >
                {albums.map((album) => (
                  <option key={album.id} value={album.id}>
                    {album.title}
                  </option>
                ))}
              </select>
            </Field>
            <ImageUploadField
              label="Image"
              value={imageForm.url}
              onChange={(url) =>
                  setImageForm((current) => ({
                    ...current,
                    url,
                  }))
                }
            />
            <Field label="Alt text">
              <input
                className={inputClass}
                value={imageForm.alt}
                onChange={(event) =>
                  setImageForm((current) => ({
                    ...current,
                    alt: event.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Caption">
              <textarea
                className={textareaClass}
                value={imageForm.caption}
                onChange={(event) =>
                  setImageForm((current) => ({
                    ...current,
                    caption: event.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <button
            className={`${primaryButtonClass} mt-5 w-full`}
            disabled={savingImage || !imageForm.albumId}
            type="submit"
          >
            {savingImage ? "Saving..." : "Add Image"}
          </button>
        </form>
      </div>
      ) : null}

      <section className={`mt-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "manage" || isReadOnly ? "block" : "hidden"} xl:block`}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-black text-slate-950">Albums</h2>
          <button
            type="button"
            onClick={() => loadData()}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Refresh gallery"
          >
            <RefreshCw size={17} />
          </button>
        </div>
        {albums.length === 0 ? (
          <EmptyState label="No albums found." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {albums.map((album) => (
              <article
                key={album.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-950">{album.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {album.category?.name ?? "Category"} / {album.year ?? "No year"}
                    </p>
                    <p className="mt-3 text-sm font-bold text-[#0f3157]">
                      {album._count?.images ?? 0} photos
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => loadAlbum(album.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-slate-600 hover:bg-slate-50">
                      View
                    </button>
                    {canWriteContent ? (
                    <button type="button" onClick={() => editAlbum(album)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" aria-label={`Edit ${album.title}`}>
                      <Pencil size={16} />
                    </button>
                    ) : null}
                    {canWriteContent ? (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        title: `Delete ${album.title}?`,
                        body:
                          "This album and its photos will be removed from the public gallery.",
                        confirmLabel: "Delete",
                        tone: "danger",
                        onConfirm: () => deleteAlbum(album),
                      })
                    }
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${album.title}`}
                  >
                      <Trash2 size={16} />
                    </button>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={`mt-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "manage" || isReadOnly ? "block" : "hidden"} xl:block`}>
        <h2 className="text-lg font-black text-slate-950">Categories</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article key={category.id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-slate-950">{category.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{category.slug}</p>
                  {category.description ? (
                    <p className="mt-3 text-sm leading-6 text-slate-600">{category.description}</p>
                  ) : null}
                  {category.overviewTitle ? (
                    <p className="mt-3 text-xs font-black uppercase tracking-[0.14em] text-[#b88716]">{category.overviewTitle}</p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  {canWriteContent ? (
                  <button type="button" onClick={() => editCategory(category)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" aria-label={`Edit ${category.name}`}>
                    <Pencil size={16} />
                  </button>
                  ) : null}
                  {canWriteContent ? (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        title: `Delete ${category.name}?`,
                        body:
                          "This category and every album/photo inside it will be removed.",
                        confirmLabel: "Delete",
                        tone: "danger",
                        onConfirm: () => deleteCategory(category),
                      })
                    }
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${category.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {activeAlbum ? (
        <section className={`mt-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "manage" || isReadOnly ? "block" : "hidden"} xl:block`}>
          <h2 className="text-lg font-black text-slate-950">
            Images In {activeAlbum.title}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(activeAlbum.images ?? []).map((image) => (
              <article key={image.id} className="overflow-hidden rounded-lg border border-slate-200">
                <img src={image.url} alt={image.alt ?? ""} className="h-36 w-full object-cover" />
                <div className="flex items-center justify-between gap-2 p-3">
                  <p className="truncate text-xs font-semibold text-slate-500">
                    {image.caption || image.alt || "Gallery image"}
                  </p>
                  {canWriteContent ? (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        title: "Delete this image?",
                        body: "This image will be removed from the gallery album.",
                        confirmLabel: "Delete",
                        tone: "danger",
                        onConfirm: () => deleteImage(image.id),
                      })
                    }
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                    aria-label="Delete image"
                  >
                    <Trash2 size={15} />
                  </button>
                  ) : null}
                </div>
                  {canWriteContent ? (
                    <select
                      className={`${inputClass} m-3 mt-0 w-[calc(100%-1.5rem)] text-xs`}
                      value={activeAlbum.id}
                      disabled={movingImageId === image.id}
                      onChange={(event) => moveImageToAlbum(image.id, event.target.value)}
                    >
                      {albums.map((album) => (
                        <option key={album.id} value={album.id}>
                          Move to {album.title}
                        </option>
                      ))}
                    </select>
                  ) : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}
      <PreviewModal
        open={categoryEditOpen}
        title="Edit Gallery Category"
        onClose={() => setCategoryEditOpen(false)}
      >
        <form onSubmit={updateCategoryFromModal} className="grid gap-4 bg-white p-5">
          <Field label="Name">
            <input
              className={inputClass}
              value={categoryEditForm.name}
              onChange={(event) =>
                setCategoryEditForm((current) => ({
                  ...current,
                  name: event.target.value,
                  slug: createSlug(event.target.value),
                }))
              }
              required
            />
          </Field>
          <Field label="Slug">
            <input
              className={inputClass}
              value={categoryEditForm.slug}
              onChange={(event) =>
                setCategoryEditForm((current) => ({ ...current, slug: event.target.value }))
              }
              required
            />
          </Field>
          <Field label="Description">
            <textarea
              className={textareaClass}
              value={categoryEditForm.description}
              onChange={(event) =>
                setCategoryEditForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
            />
          </Field>
          <Field label="Public overview title">
            <input
              className={inputClass}
              value={categoryEditForm.overviewTitle}
              onChange={(event) =>
                setCategoryEditForm((current) => ({
                  ...current,
                  overviewTitle: event.target.value,
                }))
              }
              placeholder="What This Gallery Is About"
            />
          </Field>
          <Field label="Public overview body">
            <textarea
              className={textareaClass}
              value={categoryEditForm.overviewBody}
              onChange={(event) =>
                setCategoryEditForm((current) => ({
                  ...current,
                  overviewBody: event.target.value,
                }))
              }
            />
          </Field>
          <ImageUploadField
            label="Cover image"
            value={categoryEditForm.coverImageUrl}
            onChange={(url) =>
              setCategoryEditForm((current) => ({ ...current, coverImageUrl: url }))
            }
          />
          <button type="submit" disabled={savingCategory} className={primaryButtonClass}>
            {savingCategory ? "Saving..." : "Update Category"}
          </button>
        </form>
      </PreviewModal>      <ConfirmDialog
        action={confirmAction}
        onClose={() => setConfirmAction(null)}
      />
    </>
  );
}





