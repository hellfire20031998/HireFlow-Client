"use client";

import { useRef, useState, useEffect } from "react";

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500";

export interface SearchableSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
  getLabel?: (value: string) => string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Select…",
  label,
  className = "",
  getLabel,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = query.trim()
    ? options.filter((o) =>
        o.toLowerCase().includes(query.toLowerCase().trim())
      )
    : options;

  const displayValue = value
    ? getLabel?.(options.find((o) => o === value) ?? value) ??
      (options.find((o) => o === value) ?? value)
    : "";

  useEffect(() => {
    if (!open) {
      setQuery("");
    } else {
      setQuery("");
      const t = setTimeout(() => inputRef.current?.focus(), 0);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-medium text-slate-400 mb-1">
          {label}
        </label>
      )}
      <input
        ref={inputRef}
        type="text"
        readOnly={!open}
        value={open ? query : displayValue}
        onChange={(e) => open && setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        placeholder={placeholder}
        className={`${inputClass} pr-8`}
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
        ▼
      </span>
      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 shadow-lg overflow-hidden">
          <div className="max-h-48 overflow-auto py-1">
            <button
              type="button"
              className="w-full px-4 py-2 text-left text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              {placeholder}
            </button>
            {filtered.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-800 hover:text-white ${
                  opt === value ? "text-cyan-300 bg-cyan-500/10" : "text-slate-200"
                }`}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
              >
                {getLabel?.(opt) ?? opt}
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="px-4 py-3 text-sm text-slate-500">No matches</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
