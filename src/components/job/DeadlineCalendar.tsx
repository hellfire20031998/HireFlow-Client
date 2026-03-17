"use client";

import { useRef, useState, useEffect } from "react";

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500";

function toLocalYYYYMMDD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toLocalHHMM(d: Date): string {
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

/** Value/onChange use "YYYY-MM-DDTHH:mm" (datetime-local format) or "". */
export interface DeadlineCalendarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function DeadlineCalendar({
  value,
  onChange,
  placeholder = "Select deadline",
  label,
  className = "",
}: DeadlineCalendarProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const valueDate = value ? new Date(value) : null;
  const displayText = valueDate
    ? `${toLocalYYYYMMDD(valueDate)} ${toLocalHHMM(valueDate)}`
    : "";

  const [viewDate, setViewDate] = useState(() => valueDate ?? new Date());

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const days: (number | null)[] = [];
  for (let i = 0; i < startPad; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const monthNames = "January,February,March,April,May,June,July,August,September,October,November,December".split(",");
  const dow = "Sun,Mon,Tue,Wed,Thu,Fri,Sat".split(",");

  function selectDay(day: number) {
    const d = new Date(year, month, day);
    const datePart = toLocalYYYYMMDD(d);
    const timePart = valueDate ? toLocalHHMM(valueDate) : "23:59";
    onChange(`${datePart}T${timePart}`);
    setOpen(false);
  }

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-medium text-slate-400 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`${inputClass} text-left flex items-center justify-between gap-2 min-h-[42px] cursor-pointer`}
      >
        <span className={displayText ? "text-white" : "text-slate-500"}>
          {displayText || placeholder}
        </span>
        <span className="text-slate-400 shrink-0" aria-hidden>📅</span>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 left-0 rounded-lg border border-slate-700 bg-slate-900 shadow-lg overflow-hidden p-3 min-w-[280px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="p-1.5 rounded text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Previous month"
            >
              ‹
            </button>
            <span className="text-sm font-medium text-slate-200">
              {monthNames[month]} {year}
            </span>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="p-1.5 rounded text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Next month"
            >
              ›
            </button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
            {dow.map((d) => (
              <div key={d} className="py-1 text-slate-500 font-medium">
                {d}
              </div>
            ))}
            {days.map((d, i) =>
              d === null ? (
                <div key={`e-${i}`} />
              ) : (
                <button
                  key={d}
                  type="button"
                  onClick={() => selectDay(d)}
                  className={`py-2 rounded hover:bg-slate-700 text-slate-200 ${
                    valueDate &&
                    valueDate.getFullYear() === year &&
                    valueDate.getMonth() === month &&
                    valueDate.getDate() === d
                      ? "bg-cyan-500/30 text-cyan-200"
                      : ""
                  }`}
                >
                  {d}
                </button>
              )
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-700">
            <label className="block text-xs text-slate-500 mb-1">Time</label>
            <input
              type="time"
              value={valueDate ? toLocalHHMM(valueDate) : "23:59"}
              onChange={(e) => {
                const t = e.target.value;
                const datePart = valueDate ? toLocalYYYYMMDD(valueDate) : toLocalYYYYMMDD(new Date());
                onChange(`${datePart}T${t}`);
              }}
              className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}
