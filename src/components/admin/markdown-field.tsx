"use client";

import { useRef, useState } from "react";
import { Bold, Italic, List, ListOrdered, Heading, Eye, Pencil } from "lucide-react";
import { Markdown } from "@/components/markdown";

const inputCls =
  "w-full rounded-b-xl border border-t-0 border-border bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-400";

/**
 * A plain-text Markdown editor: a textarea with a small formatting toolbar and
 * a live preview. Submits the raw Markdown through a hidden input named `name`,
 * so pasting formatted text from AI (bullets, headings, bold, emoji) keeps its
 * structure and renders cleanly on the storefront.
 */
export function MarkdownField({
  name,
  defaultValue = "",
  rows = 10,
}: {
  name: string;
  defaultValue?: string;
  rows?: number;
}) {
  const [value, setValue] = useState(defaultValue);
  const [preview, setPreview] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  function restore(start: number, end: number) {
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.selectionStart = start;
      el.selectionEnd = end;
    });
  }

  function surround(marker: string) {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const sel = value.slice(s, e) || "text";
    const next = value.slice(0, s) + marker + sel + marker + value.slice(e);
    setValue(next);
    restore(s + marker.length, s + marker.length + sel.length);
  }

  function prefixLines(prefix: string, numbered = false) {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    const nl = value.indexOf("\n", e);
    const lineEnd = nl === -1 ? value.length : nl;
    const block = value.slice(lineStart, lineEnd);
    const newBlock = block
      .split("\n")
      .map((ln, i) => {
        const bare = ln.replace(/^(\s*([-*]|\d+\.)\s+|#+\s+)/, "");
        return (numbered ? `${i + 1}. ` : prefix) + bare;
      })
      .join("\n");
    const next = value.slice(0, lineStart) + newBlock + value.slice(lineEnd);
    setValue(next);
    restore(lineStart, lineStart + newBlock.length);
  }

  const btn =
    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand-800 hover:bg-brand-100";

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap items-center gap-1 rounded-t-xl border border-border bg-brand-50 px-2 py-1.5">
        <button type="button" onClick={() => surround("**")} className={btn} title="Bold"><Bold className="h-3.5 w-3.5" /></button>
        <button type="button" onClick={() => surround("*")} className={btn} title="Italic"><Italic className="h-3.5 w-3.5" /></button>
        <button type="button" onClick={() => prefixLines("### ")} className={btn} title="Heading"><Heading className="h-3.5 w-3.5" /></button>
        <button type="button" onClick={() => prefixLines("- ")} className={btn} title="Bullet list"><List className="h-3.5 w-3.5" /></button>
        <button type="button" onClick={() => prefixLines("", true)} className={btn} title="Numbered list"><ListOrdered className="h-3.5 w-3.5" /></button>
        <span className="mx-1 h-4 w-px bg-border" />
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className={`${btn} ml-auto`}
          title={preview ? "Edit" : "Preview"}
        >
          {preview ? (<><Pencil className="h-3.5 w-3.5" /> Edit</>) : (<><Eye className="h-3.5 w-3.5" /> Preview</>)}
        </button>
      </div>

      {preview ? (
        <div className="min-h-[12rem] rounded-b-xl border border-t-0 border-border bg-white px-4 py-3">
          {value.trim() ? (
            <Markdown>{value}</Markdown>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          ref={ref}
          rows={rows}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Paste or type here. Use the buttons above, or Markdown: **bold**, - bullet, ### heading. Emoji work too 🙂"
          className={inputCls}
        />
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">
        Supports Markdown — paste straight from AI and it keeps bullets, headings and emoji. Use{" "}
        <strong>Preview</strong> to see exactly how it will look in the store.
      </p>
    </div>
  );
}
