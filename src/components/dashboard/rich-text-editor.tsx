"use client";

import { useEffect, useId, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extension-placeholder";
import DOMPurify from "dompurify";
import { Bold, Eraser, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Strikethrough, Table2, Underline, Undo2 } from "lucide-react";

const tools = [
  { label: "Bold", icon: Bold, mark: "bold", run: (e: Editor) => e.chain().focus().toggleBold().run() },
  { label: "Italic", icon: Italic, mark: "italic", run: (e: Editor) => e.chain().focus().toggleItalic().run() },
  { label: "Underline", icon: Underline, mark: "underline", run: (e: Editor) => e.chain().focus().toggleUnderline().run() },
  { label: "Strikethrough", icon: Strikethrough, mark: "strike", run: (e: Editor) => e.chain().focus().toggleStrike().run() },
  { label: "Bullet list", icon: List, mark: "bulletList", run: (e: Editor) => e.chain().focus().toggleBulletList().run() },
  { label: "Numbered list", icon: ListOrdered, mark: "orderedList", run: (e: Editor) => e.chain().focus().toggleOrderedList().run() },
  { label: "Block quote", icon: Quote, mark: "blockquote", run: (e: Editor) => e.chain().focus().toggleBlockquote().run() },
  { label: "Divider", icon: Minus, run: (e: Editor) => e.chain().focus().setHorizontalRule().run() },
  { label: "Insert table", icon: Table2, run: (e: Editor) => e.chain().focus().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run() },
  { label: "Clear formatting", icon: Eraser, run: (e: Editor) => e.chain().focus().unsetAllMarks().clearNodes().run() },
];

const tableActions = [
  { label: "Add row", run: (e: Editor) => e.chain().focus().addRowAfter().run() },
  { label: "Remove row", run: (e: Editor) => e.chain().focus().deleteRow().run() },
  { label: "Add column", run: (e: Editor) => e.chain().focus().addColumnAfter().run() },
  { label: "Remove column", run: (e: Editor) => e.chain().focus().deleteColumn().run() },
  { label: "Toggle header", run: (e: Editor) => e.chain().focus().toggleHeaderRow().run() },
  { label: "Delete table", run: (e: Editor) => e.chain().focus().deleteTable().run() },
];

function safeLink(value: string) {
  try {
    const url = new URL(value, "https://allsaintssurulerebrigade.com");
    return ["https:", "http:", "mailto:", "tel:"].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function cleanClipboardHtml(html: string) {
  const fragment = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "div", "span", "br", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "del", "strike", "ul", "ol", "li", "a", "blockquote", "hr", "pre", "code", "table", "tbody", "thead", "tr", "th", "td"],
    ALLOWED_ATTR: ["style", "href", "start", "rowspan", "colspan"],
    ALLOW_DATA_ATTR: false,
    RETURN_DOM_FRAGMENT: true,
  });
  if (!fragment) return "";
  // Word and Docs sometimes express inline marks as styles instead of tags.
  for (const element of fragment.querySelectorAll<HTMLElement>("[style]")) {
    const { fontWeight, fontStyle, textDecoration } = element.style;
    element.removeAttribute("style");
    const tags = [fontWeight === "bold" || Number(fontWeight) >= 600 ? "strong" : "",
      fontStyle === "italic" ? "em" : "", textDecoration.includes("underline") ? "u" : "",
      textDecoration.includes("line-through") ? "s" : ""].filter(Boolean);
    if (!element.matches("p, div, span")) continue;
    for (const tag of tags) {
      const mark = document.createElement(tag);
      mark.append(...element.childNodes);
      element.append(mark);
    }
  }
  const container = document.createElement("div");
  container.append(fragment);
  return container.innerHTML;
}

const documentExtensions = [
  StarterKit.configure({ link: {
    openOnClick: false,
    defaultProtocol: "https",
    isAllowedUri: (url, context) => context.defaultValidate(url) && safeLink(url),
    HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
  } }),
  TableKit,
  Markdown.configure({ markedOptions: { gfm: true, breaks: true } }),
];

const iconButton = "inline-grid h-9 w-9 shrink-0 place-items-center rounded-md border border-transparent text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#0f3157] aria-pressed:border-slate-200 aria-pressed:bg-slate-200 aria-pressed:text-[#0f3157] disabled:opacity-40";

export default function RichTextEditor({ value, onChange, label = "Full content" }: {
  value: string;
  onChange: (content: string) => void;
  label?: string;
}) {
  const id = useId();
  const [mode, setMode] = useState<"visual" | "markdown">("visual");
  const [link, setLink] = useState<string | null>(null);
  const [linkError, setLinkError] = useState("");
  const lastEditorValue = useRef(value);
  const editor = useEditor({
    extensions: [...documentExtensions, Placeholder.configure({ placeholder: "Write the full event story..." })],
    immediatelyRender: false,
    content: value,
    contentType: "markdown",
    editorProps: {
      attributes: { class: "event-prose min-h-52 px-4 py-4 focus:outline-none sm:px-5", role: "textbox", "aria-multiline": "true", "aria-labelledby": id },
      transformPastedHTML: cleanClipboardHtml,
    },
    onUpdate: ({ editor: current }) => {
      const next = current.isEmpty ? "" : current.getMarkdown();
      lastEditorValue.current = next;
      onChange(next);
    },
  });

  useEffect(() => {
    if (mode === "visual" && editor && value !== lastEditorValue.current) {
      lastEditorValue.current = value;
      editor.commands.setContent(value, { contentType: "markdown", emitUpdate: false });
    }
  }, [editor, mode, value]);

  const selection = useEditorState({ editor, selector: ({ editor: current }) => current ? {
    heading: current.isActive("heading") ? String(current.getAttributes("heading").level) : "0",
    marks: tools.map(({ mark }) => Boolean(mark && current.isActive(mark))),
    canUndo: current.can().undo(),
    canRedo: current.can().redo(),
    table: current.isActive("table"),
    link: current.isActive("link"),
  } : null });

  function applyLink() {
    if (!editor || link === null) return;
    const href = link.trim();
    if (!href || !safeLink(href)) {
      setLinkError("Enter a valid web, email, or phone link.");
      return;
    }
    const chain = editor.chain().focus().extendMarkRange("link");
    if (editor.state.selection.empty && !editor.isActive("link")) chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    setLink(null);
  }

  return (
    <div className="min-w-0" data-event-editor>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span id={id} className="text-sm font-bold text-slate-700">{label}</span>
        <div role="group" aria-label="Content editing mode" className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
          {(["visual", "markdown"] as const).map((item) => (
            <button key={item} type="button" aria-pressed={mode === item} onClick={() => { setMode(item); setLink(null); }} className="min-h-8 rounded px-2.5 text-xs font-bold capitalize text-slate-700 aria-pressed:bg-[#0f3157] aria-pressed:text-white">{item}</button>
          ))}
        </div>
      </div>

      <div className="min-w-0 rounded-lg border border-slate-200 bg-white focus-within:border-[#b18422]">
        {mode === "markdown" ? (
          <textarea aria-label={`${label} Markdown`} className="block min-h-52 w-full min-w-0 resize-y wrap-anywhere rounded-lg p-4 font-mono text-sm leading-6 outline-none" wrap="soft" value={value} onChange={(event) => onChange(event.target.value)} />
        ) : (
          <>
            {editor && selection && (
              <div role="group" aria-label="Text formatting" className="flex min-w-0 flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-2">
                <select aria-label="Paragraph style" className="h-9 max-w-full rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold" value={selection.heading} onChange={(event) => {
                  const level = Number(event.target.value) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
                  if (level) editor.chain().focus().setHeading({ level }).run();
                  else editor.chain().focus().setParagraph().run();
                }}>
                  <option value="0">Paragraph</option>
                  {[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={level}>Heading {level}</option>)}
                </select>
                {tools.map(({ label: toolLabel, icon: Icon, mark, run }, index) => (
                  <button key={toolLabel} type="button" className={iconButton} title={toolLabel} aria-label={toolLabel} aria-pressed={mark ? selection.marks[index] : undefined} onMouseDown={(event) => event.preventDefault()} onClick={() => run(editor)}><Icon size={17} /></button>
                ))}
                <button type="button" className={iconButton} title="Add or edit link" aria-label="Add or edit link" aria-pressed={selection.link} onMouseDown={(event) => event.preventDefault()} onClick={() => { setLink(editor.getAttributes("link").href ?? ""); setLinkError(""); }}><Link2 size={17} /></button>
                <button type="button" className={iconButton} title="Undo" aria-label="Undo" disabled={!selection.canUndo} onClick={() => editor.chain().focus().undo().run()}><Undo2 size={17} /></button>
                <button type="button" className={iconButton} title="Redo" aria-label="Redo" disabled={!selection.canRedo} onClick={() => editor.chain().focus().redo().run()}><Redo2 size={17} /></button>
                {selection.table && (
                  <select aria-label="Table actions" className="h-9 max-w-full rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold" value="" onChange={(event) => tableActions.find(({ label: action }) => action === event.target.value)?.run(editor)}>
                    <option value="" disabled>Table actions</option>
                    {tableActions.map(({ label: action }) => <option key={action}>{action}</option>)}
                  </select>
                )}
              </div>
            )}
            {link !== null && editor && (
              <div className="border-b border-slate-200 p-3">
                <div className="flex flex-wrap gap-2">
                  <input type="text" aria-label="Link URL" value={link} onChange={(event) => { setLink(event.target.value); setLinkError(""); }} placeholder="https://" className="min-w-0 flex-1 basis-44 rounded-md border border-slate-200 p-2 text-sm" onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); applyLink(); } }} />
                  <button type="button" className="rounded-md bg-[#0f3157] px-3 py-2 text-xs font-bold text-white" onClick={applyLink}>Apply link</button>
                  {selection?.link && <button type="button" className="rounded-md border border-slate-200 px-3 py-2 text-xs font-bold" onClick={() => { editor.chain().focus().extendMarkRange("link").unsetLink().run(); setLink(null); }}>Remove link</button>}
                  <button type="button" className="rounded-md border border-slate-200 px-3 py-2 text-xs font-bold" onClick={() => setLink(null)}>Cancel</button>
                </div>
                {linkError && <p role="alert" className="mt-2 text-xs text-red-700">{linkError}</p>}
              </div>
            )}
            {editor ? <EditorContent editor={editor} /> : <p role="status" className="min-h-52 p-4 text-sm text-slate-600">Loading editor...</p>}
          </>
        )}
      </div>
    </div>
  );
}

export function RichTextPreview({ content }: { content: string }) {
  const editor = useEditor({
    extensions: documentExtensions,
    immediatelyRender: false,
    editable: false,
    content,
    contentType: "markdown",
    editorProps: { attributes: { class: "event-prose" } },
  }, [content]);
  return editor ? <EditorContent editor={editor} /> : <p role="status" className="text-sm text-slate-600">Loading preview...</p>;
}
