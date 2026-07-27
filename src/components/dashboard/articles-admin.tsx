"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  FileText,
  ImageOff,
  Pencil,
  PlusCircle,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { apiRequest, createSlug, type Paginated } from "@/lib/api";
import type { Article, ArticleCategory } from "@/lib/types";
import ConfirmDialog, { type ConfirmDialogState } from "./confirm-dialog";
import ImageUploadField from "./image-upload-field";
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
  excerpt: "",
  deck: "",
  content: "",
  categoryId: "",
  coverImageUrl: "",
  readTime: "4 min read",
  status: "DRAFT",
  featured: false,
};

export default function ArticlesAdmin() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    description: "",
  });
  const [categoryMoveTargets, setCategoryMoveTargets] = useState<Record<string, string>>({});
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"write" | "manage">("write");
  const [articlePage, setArticlePage] = useState(1);
  const [categoryPage, setCategoryPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<ConfirmDialogState | null>(
    null,
  );
  const { showToast } = useToast();
  const { canWriteContent, isReadOnly } = useDashboardPermissions();

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === form.categoryId),
    [categories, form.categoryId],
  );

  async function loadData() {
    setLoading(true);
    const [articleResponse, categoryResponse] = await Promise.all([
      apiRequest<Paginated<Article>>("/articles/admin/all?limit=100", {
        auth: true,
      }),
      apiRequest<ArticleCategory[]>("/articles/categories"),
    ]);
    setArticles(articleResponse.items);
    setCategories(categoryResponse);
    setForm((current) => ({
      ...current,
      categoryId: current.categoryId || categoryResponse[0]?.id || "",
    }));
    setLoading(false);
  }

  useEffect(() => {
    loadData().catch(() => setLoading(false));
  }, []);

  async function saveArticle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice("");

    try {
      await apiRequest<Article>(editingId ? `/articles/${editingId}` : "/articles", {
        method: editingId ? "PATCH" : "POST",
        auth: true,
        body: JSON.stringify({
          title: form.title,
          slug: form.slug || createSlug(form.title),
          excerpt: form.excerpt,
          deck: form.deck || form.excerpt,
          content: form.content,
          categoryId: form.categoryId,
          coverImageUrl: form.coverImageUrl || undefined,
          readTime: form.readTime,
          status: form.status,
          featured: form.featured,
          publishedAt:
            form.status === "PUBLISHED" ? new Date().toISOString() : undefined,
        }),
      });
      setNotice(editingId ? "Article updated successfully." : "Article created successfully.");
      showToast(
        editingId ? "Article updated successfully." : "Article created successfully.",
        "success",
      );
      setForm({ ...initialForm, categoryId: categories[0]?.id || "" });
      setEditingId(null);
      await loadData();
      setActiveTab("manage");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not save article.";
      setNotice(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  function editArticle(article: Article) {
    setEditingId(article.id);
    setForm({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      deck: article.deck ?? "",
      content: article.content,
      categoryId: article.category?.id ?? categories[0]?.id ?? "",
      coverImageUrl: article.coverImageUrl ?? "",
      readTime: article.readTime ?? "4 min read",
      status: article.status,
      featured: article.featured,
    });
    setNotice("Editing selected article. Add updated full content before saving.");
  }

  async function deleteArticle(article: Article) {
    try {
      await apiRequest(`/articles/${article.id}`, { method: "DELETE", auth: true });
      setNotice("Article deleted.");
      showToast("Article deleted.", "success");
      await loadData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not delete article.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    try {
      await apiRequest<ArticleCategory>("/articles/categories", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          name: categoryForm.name,
          slug: categoryForm.slug || createSlug(categoryForm.name),
          description: categoryForm.description || undefined,
        }),
      });
      setCategoryForm({ name: "", slug: "", description: "" });
      showToast("Article category created.", "success");
      await loadData();
      setActiveTab("manage");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not create category.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  async function deleteCategory(category: ArticleCategory, moveToCategoryId?: string) {
    try {
      const query =
        moveToCategoryId
          ? `?moveToCategoryId=${moveToCategoryId}`
          : "";
      await apiRequest(`/articles/categories/${category.id}${query}`, {
        method: "DELETE",
        auth: true,
      });
      showToast(
        moveToCategoryId
          ? "Category deleted and articles moved."
          : "Category and its articles deleted.",
        "success",
      );
      await loadData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not delete category.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ ...initialForm, categoryId: categories[0]?.id || "" });
    setNotice("");
  }


  const articlePageSize = 6;
  const categoryPageSize = 5;
  const articleTotalPages = Math.max(1, Math.ceil(articles.length / articlePageSize));
  const categoryTotalPages = Math.max(1, Math.ceil(categories.length / categoryPageSize));
  const paginatedArticles = articles.slice(
    (Math.min(articlePage, articleTotalPages) - 1) * articlePageSize,
    Math.min(articlePage, articleTotalPages) * articlePageSize,
  );
  const paginatedCategories = categories.slice(
    (Math.min(categoryPage, categoryTotalPages) - 1) * categoryPageSize,
    Math.min(categoryPage, categoryTotalPages) * categoryPageSize,
  );
  const previewParagraphs = (form.content || form.excerpt || "Article content preview.")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow="Content"
        title="Articles"
        description="Create and review published stories, devotionals, history notes and news updates."
      />

      <DashboardTabs
        active={activeTab}
        onChange={setActiveTab}
        tabs={[
          ...(canWriteContent
            ? [{ value: "write" as const, label: "Write Article" }]
            : []),
          { value: "manage", label: "Library & Categories" },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        {canWriteContent ? (
        <div className={`space-y-6 ${activeTab === "write" ? "block" : "hidden"} xl:block`}>
          <form
            onSubmit={saveArticle}
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
          >
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-black text-slate-950">
              {editingId ? "Edit Article" : "New Article"}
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
              <PlusCircle size={20} className="text-[#dfaa2b]" />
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
            <Field label="Category">
              <select
                className={inputClass}
                value={form.categoryId}
                onChange={(event) =>
                  setForm((current) => ({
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
            <Field label="Excerpt">
              <textarea
                className={textareaClass}
                value={form.excerpt}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    excerpt: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label="Full content">
              <textarea
                className={textareaClass}
                value={form.content}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    content: event.target.value,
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

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <select
                  className={`${inputClass} w-full min-w-0`}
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
              <Field label="Read time">
                <input
                  className={inputClass}
                  value={form.readTime}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      readTime: event.target.value,
                    }))
                  }
                />
              </Field>
            </div>

            <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm font-bold text-slate-700">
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
              Feature this article
            </label>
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
              disabled={saving || !selectedCategory}
              className={primaryButtonClass}
            >
              {saving ? "Saving..." : editingId ? "Update Article" : "Create Article"}
            </button>
          </div>
          </form>

          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0f3157]">
                <FileText size={21} />
              </span>
              <div>
                <h2 className="text-lg font-black text-slate-950">
                  Article Preview
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Open a responsive preview of the article exactly from the current form before publishing.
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

        <section className={`lg:min-w-2xl min-w-0  overflow-hidden rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${activeTab === "manage" || isReadOnly ? "block" : "hidden"} xl:block`}>
          <div className="mb-6 min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-lg font-black text-slate-950">
              Article Categories
            </h2>
            {canWriteContent ? (
            <form onSubmit={createCategory} className="mt-4 grid gap-3 sm:grid-cols-3">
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
                placeholder="Category name"
                required
              />
              <input
                className={inputClass}
                value={categoryForm.slug}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    slug: event.target.value,
                  }))
                }
                placeholder="category-slug"
                required
              />
              <button type="submit" className={primaryButtonClass}>
                Create Category
              </button>
              <textarea
                className={`${textareaClass} sm:col-span-3`}
                value={categoryForm.description}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Category description"
              />
            </form>
            ) : null}

            <div className="mt-4 grid min-w-0 gap-3">
              <div className="grid min-w-0 gap-2">
                {paginatedCategories.map((category) => (
                  <div
                    key={category.id}
                    className="grid min-w-0 gap-3 overflow-hidden rounded-lg border border-slate-200 bg-white p-3 lg:grid-cols-[minmax(0,1fr)_minmax(180px,0.75fr)_auto]"
                  >
                    <div className="min-w-0">
                      <p className="break-words font-black text-slate-950">{category.name}</p>
                      <p className="truncate text-xs text-slate-500">{category.slug}</p>
                    </div>
                    {canWriteContent ? (
                    <select
                      className={`${inputClass} w-full min-w-0`}
                      value={categoryMoveTargets[category.id] ?? ""}
                      onChange={(event) =>
                        setCategoryMoveTargets((current) => ({
                          ...current,
                          [category.id]: event.target.value,
                        }))
                      }
                    >
                      <option value="">Move articles into...</option>
                      {categories
                        .filter((target) => target.id !== category.id)
                        .map((target) => (
                          <option key={target.id} value={target.id}>
                            {target.name}
                          </option>
                        ))}
                    </select>
                    ) : null}
                    {canWriteContent ? (
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: `Move and delete ${category.name}?`,
                            body:
                              "Articles in this category will be moved to the selected category before this category is deleted.",
                            confirmLabel: "Move & Delete",
                            tone: "danger",
                            onConfirm: () =>
                              deleteCategory(
                                category,
                                categoryMoveTargets[category.id],
                              ),
                          })
                        }
                        disabled={!categoryMoveTargets[category.id]}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-slate-600 disabled:opacity-40"
                      >
                        Move & Delete
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: `Delete ${category.name}?`,
                            body:
                              "This deletes the category and all articles inside it. This cannot be undone.",
                            confirmLabel: "Delete",
                            tone: "danger",
                            onConfirm: () => deleteCategory(category),
                          })
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-black text-red-600 hover:bg-red-50"
                      >
                        Delete With Articles
                      </button>
                    </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
              {categoryTotalPages > 1 ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm font-bold text-slate-600">
                  <span>
                    Page {Math.min(categoryPage, categoryTotalPages)} of {categoryTotalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCategoryPage((page) => Math.max(1, page - 1))}
                      disabled={categoryPage <= 1}
                      className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryPage((page) => Math.min(categoryTotalPages, page + 1))}
                      disabled={categoryPage >= categoryTotalPages}
                      className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              ) : null}
          </div>

          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-black text-slate-950">
              Article Library
            </h2>
            <button
              type="button"
              onClick={() => loadData()}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Refresh articles"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          <div className="space-y-3">
            {articles.length === 0 ? (
              <EmptyState label={loading ? "Loading articles..." : "No articles found."} />
            ) : (
              paginatedArticles.map((article) => (
                <article
                  key={article.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-base font-black text-slate-950">
                        {article.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {article.category?.name ?? "Uncategorised"} / {article.slug}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={article.status} />
                      {canWriteContent ? (
                      <button
                        type="button"
                        onClick={() => editArticle(article)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                        aria-label={`Edit ${article.title}`}
                      >
                        <Pencil size={16} />
                      </button>
                      ) : null}
                      {canWriteContent ? (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: `Delete ${article.title}?`,
                            body:
                              "This article will be removed from the dashboard and public website.",
                            confirmLabel: "Delete",
                            tone: "danger",
                            onConfirm: () => deleteArticle(article),
                          })
                        }
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${article.title}`}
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
            {articleTotalPages > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm font-bold text-slate-600">
                <span>
                  Page {Math.min(articlePage, articleTotalPages)} of {articleTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setArticlePage((page) => Math.max(1, page - 1))}
                    disabled={articlePage <= 1}
                    className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setArticlePage((page) => Math.min(articleTotalPages, page + 1))}
                    disabled={articlePage >= articleTotalPages}
                    className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}        </section>
      </div>

      <PreviewModal
        open={previewOpen}
        title={form.title || "Article Preview"}
        onClose={() => setPreviewOpen(false)}
      >
        <article className="bg-white">
          <div className="relative min-h-[260px] bg-[#0f3157] text-white sm:min-h-[360px]">
            {form.coverImageUrl ? (
              <img
                src={form.coverImageUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[#12375f] text-white/30">
                <ImageOff size={82} />
              </div>
            )}
            <div className="absolute inset-0 bg-[#0f3157]/75" />
            <div className="relative z-10 flex min-h-[260px] flex-col justify-end p-5 sm:min-h-[360px] sm:p-8">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#dfaa2b]">
                {selectedCategory?.name ?? "Category"} / {form.status}
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
                {form.title || "Article title preview"}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
                {form.deck || form.excerpt || "Article deck preview."}
              </p>
            </div>
          </div>
          <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
            <p className="border-l-4 border-[#dfaa2b] pl-4 text-lg font-bold leading-8 text-slate-950">
              {form.excerpt ||
                "The excerpt appears here. It is the short summary readers see before opening the full article."}
            </p>
            <div className="mt-8 space-y-5 text-base leading-8 text-slate-700">
              {previewParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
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




