"use client";

import { useCallback, useEffect, useRef } from "react";

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  className?: string;
  required?: boolean;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write something…",
  minHeight = "160px",
  className = "",
}: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);

  const emitChange = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const html = el.innerHTML;
    onChange(html === "<br>" ? "" : html);
  }, [onChange]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const normalized = value || "";
    if (el.innerHTML !== normalized) {
      el.innerHTML = normalized;
    }
  }, [value]);

  const exec = useCallback(
    (cmd: string, value?: string) => {
      document.execCommand(cmd, false, value);
      ref.current?.focus();
      emitChange();
    },
    [emitChange]
  );

  return (
    <div
      className={`rounded-lg border border-slate-700 bg-slate-900 focus-within:border-cyan-500 focus-within:ring-1 focus-within:ring-cyan-500 overflow-hidden ${className}`}
      style={{ minHeight }}
    >
      <div className="flex flex-wrap gap-1 border-b border-slate-700 bg-slate-800/50 px-2 py-1.5">
        <button
          type="button"
          onClick={() => exec("bold")}
          className="rounded p-1.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Bold"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          className="rounded p-1.5 text-sm italic text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Italic"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          className="rounded p-1.5 text-sm text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Bullet list"
        >
          •
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          className="rounded p-1.5 text-sm text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Numbered list"
        >
          1.
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "h2")}
          className="rounded p-1.5 text-sm text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "h3")}
          className="rounded p-1.5 text-sm text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          title="Heading 3"
        >
          H3
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        data-placeholder={placeholder}
        onInput={emitChange}
        onBlur={emitChange}
        className="min-h-[120px] px-3 py-2 text-sm text-slate-300 focus:outline-none [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-200 [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-200 [&_h3]:mt-3 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-0.5 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-500"
        style={{ outline: "none" }}
        suppressContentEditableWarning
      />
    </div>
  );
}
