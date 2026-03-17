"use client";

import { useEffect, useRef, useState } from "react";
import type { CreateJobRequest, JobDto, UpdateJobRequest } from "@/lib/job-types";
import type { EnumsResponse } from "@/lib/job-types";
import { toInstantString } from "@/lib/job-api";
import { RichTextEditor } from "./RichTextEditor";
import { SearchableSelect } from "./SearchableSelect";
import { DeadlineCalendar } from "./DeadlineCalendar";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500";
const labelClass = "block text-xs font-medium text-slate-400";

function jobToFormState(job: JobDto | null): CreateJobRequest {
  const j = job as Record<string, unknown> | null;
  if (!j) {
    return {
      title: "",
      description: "",
      aboutRole: "",
      department: "",
      location: "",
      locationType: "",
      jobType: "",
      employmentType: "",
      seniorityLevel: "",
      industries: [],
      minExperience: undefined,
      maxExperience: undefined,
      minSalary: undefined,
      maxSalary: undefined,
      openings: undefined,
      deadlineTime: "",
    };
  }
  const deadlineTime =
    (j.deadlineTime as string) ?? (j.deadline_time as string) ?? "";
  const salaryCurrency =
    (j.salaryCurrency as string) ?? (j.salary_currency as string) ?? "";
  const salaryType =
    (j.salaryType as string) ?? (j.salary_type as string) ?? "";
  return {
    title: (j.title as string) ?? "",
    description: (j.description as string) ?? "",
    aboutRole: (j.aboutRole as string) ?? (j.about_role as string) ?? "",
    department: (j.department as string) ?? "",
    location: (j.location as string) ?? "",
    locationType:
      (j.locationType as string) ?? (j.location_type as string) ?? "",
    jobType: (j.jobType as string) ?? (j.job_type as string) ?? "",
    employmentType:
      (j.employmentType as string) ??
      (j.employment_type as string) ??
      "",
    seniorityLevel:
      (j.seniorityLevel as string) ??
      (j.seniority_level as string) ??
      "",
    industries: Array.isArray(j.industries) ? (j.industries as string[]) : [],
    minExperience:
      (j.minExperience as number) ?? (j.min_experience as number) ?? undefined,
    maxExperience:
      (j.maxExperience as number) ?? (j.max_experience as number) ?? undefined,
    minSalary:
      (j.minSalary as number) ?? (j.min_salary as number) ?? undefined,
    maxSalary:
      (j.maxSalary as number) ?? (j.max_salary as number) ?? undefined,
    openings: (j.openings as number) ?? undefined,
    deadlineTime: deadlineTime ? deadlineTime.slice(0, 16) : "",
    salaryCurrency: salaryCurrency ?? "",
    salaryType: salaryType ?? "",
  };
}

export interface JobFormProps {
  enums: EnumsResponse | null;
  initialJob?: JobDto | null;
  mode: "create" | "edit";
  onSubmit: (payload: CreateJobRequest | UpdateJobRequest) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
}

export function JobForm({
  enums,
  initialJob,
  mode,
  onSubmit,
  onCancel,
  loading = false,
  error = null,
}: JobFormProps) {
  const [form, setForm] = useState<CreateJobRequest>(() =>
    jobToFormState(initialJob ?? null)
  );
  const [status, setStatus] = useState<string>(
    () => (initialJob as unknown as Record<string, unknown> | undefined)?.status as string ?? ""
  );
  const [industryOpen, setIndustryOpen] = useState(false);
  const [industrySearch, setIndustrySearch] = useState("");
  const industryDropdownRef = useRef<HTMLDivElement>(null);
  const industrySearchInputRef = useRef<HTMLInputElement>(null);

  const friendlyCurrency = (code: string): string => {
    switch (code) {
      case "INR":
        return "INR – Indian Rupee";
      case "USD":
        return "USD – US Dollar";
      case "EUR":
        return "EUR – Euro";
      case "GBP":
        return "GBP – British Pound";
      case "OTHER":
        return "Other";
      default:
        return code || "Unknown";
    }
  };

  const friendlySalaryType = (code: string): string => {
    switch (code) {
      case "PER_MONTH":
        return "Per month";
      case "PER_ANNUM":
        return "Per annum";
      case "ONE_TIME":
        return "One time";
      default:
        return code || "Unknown";
    }
  };

  const addIndustry = (value: string) => {
    const current = form.industries ?? [];
    if (current.includes(value)) return;
    setForm((p) => ({ ...p, industries: [...current, value] }));
    setIndustrySearch("");
  };

  const removeIndustry = (value: string) => {
    setForm((p) => ({
      ...p,
      industries: (p.industries ?? []).filter((i) => i !== value),
    }));
  };

  useEffect(() => {
    if (!industryOpen) {
      setIndustrySearch("");
    } else {
      const t = setTimeout(() => industrySearchInputRef.current?.focus(), 0);
      return () => clearTimeout(t);
    }
  }, [industryOpen]);

  useEffect(() => {
    if (!industryOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        industryDropdownRef.current &&
        !industryDropdownRef.current.contains(e.target as Node)
      ) {
        setIndustryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [industryOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title?.trim();
    const descriptionHtml = form.description ?? "";
    const descriptionPlain = descriptionHtml.replace(/<[^>]*>/g, "").trim();
    if (!title || !descriptionPlain) {
      return;
    }
    if (mode === "create") {
      await onSubmit({
        ...form,
        title,
        description: descriptionHtml,
        aboutRole: form.aboutRole || undefined,
        department: form.department || undefined,
        location: form.location || undefined,
        locationType: form.locationType || undefined,
        jobType: form.jobType || undefined,
        employmentType: form.employmentType || undefined,
        seniorityLevel: form.seniorityLevel || undefined,
        industries: form.industries?.length ? form.industries : undefined,
        minExperience: form.minExperience,
        maxExperience: form.maxExperience,
        minSalary: form.minSalary,
        maxSalary: form.maxSalary,
        openings: form.openings,
        salaryCurrency: form.salaryCurrency || undefined,
        salaryType: form.salaryType || undefined,
        deadlineTime: form.deadlineTime
          ? toInstantString(form.deadlineTime)
          : undefined,
      });
    } else {
      const payload: UpdateJobRequest = {};
      if (form.title !== (initialJob as unknown as Record<string, unknown>)?.title) payload.title = form.title;
      if (form.description !== (initialJob as unknown as Record<string, unknown>)?.description) payload.description = form.description;
      if (form.aboutRole !== (initialJob as unknown as Record<string, unknown>)?.aboutRole) payload.aboutRole = form.aboutRole || undefined;
      if (form.department !== (initialJob as unknown as Record<string, unknown>)?.department) payload.department = form.department || undefined;
      if (form.location !== (initialJob as unknown as Record<string, unknown>)?.location) payload.location = form.location || undefined;
      if (form.locationType !== (initialJob as unknown as Record<string, unknown>)?.locationType) payload.locationType = form.locationType || undefined;
      if (form.jobType !== (initialJob as unknown as Record<string, unknown>)?.jobType) payload.jobType = form.jobType || undefined;
      if (form.employmentType !== (initialJob as unknown as Record<string, unknown>)?.employmentType) payload.employmentType = form.employmentType || undefined;
      if (form.seniorityLevel !== (initialJob as unknown as Record<string, unknown>)?.seniorityLevel) payload.seniorityLevel = form.seniorityLevel || undefined;
      if (JSON.stringify(form.industries) !== JSON.stringify((initialJob as unknown as Record<string, unknown>)?.industries)) payload.industries = form.industries?.length ? form.industries : undefined;
      if (form.minExperience !== (initialJob as unknown as Record<string, unknown>)?.minExperience) payload.minExperience = form.minExperience;
      if (form.maxExperience !== (initialJob as unknown as Record<string, unknown>)?.maxExperience) payload.maxExperience = form.maxExperience;
      if (form.minSalary !== (initialJob as unknown as Record<string, unknown>)?.minSalary) payload.minSalary = form.minSalary;
      if (form.maxSalary !== (initialJob as unknown as Record<string, unknown>)?.maxSalary) payload.maxSalary = form.maxSalary;
      if (form.openings !== (initialJob as unknown as Record<string, unknown>)?.openings) payload.openings = form.openings;
      // Always send salary currency and type from the form so backend can persist them
      payload.salaryCurrency = form.salaryCurrency || undefined;
      payload.salaryType = form.salaryType || undefined;
      if (form.deadlineTime) payload.deadlineTime = toInstantString(form.deadlineTime);
      if (status !== (initialJob as unknown as Record<string, unknown>)?.status) payload.status = status || undefined;
      await onSubmit(payload);
    }
  };

  const deps = enums?.departments ?? [];
  const locationTypes = enums?.locationTypes ?? [];
  const jobTypes = enums?.jobTypes ?? [];
  const employmentTypes = enums?.employmentTypes ?? [];
  const seniorityLevels = enums?.seniorityLevels ?? [];
  const industries = enums?.industries ?? [];
  const jobStatuses = enums?.jobStatuses ?? [];
  const salaryCurrencies = enums?.salaryCurrencies ?? [];
  const salaryTypes = enums?.salaryTypes ?? [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div>
        <label className={labelClass}>Title <span className="text-red-400">*</span></label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          className={inputClass}
          placeholder="e.g. Senior Backend Engineer"
          required
        />
      </div>
      <div>
        <label className={labelClass}>Description <span className="text-red-400">*</span></label>
        <RichTextEditor
          value={form.description}
          onChange={(html) => setForm((p) => ({ ...p, description: html }))}
          placeholder="Job description..."
          minHeight="200px"
          required
        />
      </div>
      <div>
        <label className={labelClass}>About the role</label>
        <RichTextEditor
          value={form.aboutRole ?? ""}
          onChange={(html) => setForm((p) => ({ ...p, aboutRole: html }))}
          placeholder="About the role..."
          minHeight="140px"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Department</label>
          <SearchableSelect
            options={deps}
            value={form.department ?? ""}
            onChange={(v) => setForm((p) => ({ ...p, department: v || undefined }))}
            placeholder="Select department"
          />
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            className={inputClass}
            placeholder="e.g. Bangalore"
          />
        </div>
        <div>
          <label className={labelClass}>Location type</label>
          <SearchableSelect
            options={locationTypes}
            value={form.locationType ?? ""}
            onChange={(v) => setForm((p) => ({ ...p, locationType: v || undefined }))}
            placeholder="Select location type"
          />
        </div>
        <div>
          <label className={labelClass}>Job type</label>
          <SearchableSelect
            options={jobTypes}
            value={form.jobType ?? ""}
            onChange={(v) => setForm((p) => ({ ...p, jobType: v || undefined }))}
            placeholder="Select job type"
          />
        </div>
        <div>
          <label className={labelClass}>Employment type</label>
          <SearchableSelect
            options={employmentTypes}
            value={form.employmentType ?? ""}
            onChange={(v) => setForm((p) => ({ ...p, employmentType: v || undefined }))}
            placeholder="Select employment type"
          />
        </div>
        <div>
          <label className={labelClass}>Seniority level</label>
          <SearchableSelect
            options={seniorityLevels}
            value={form.seniorityLevel ?? ""}
            onChange={(v) => setForm((p) => ({ ...p, seniorityLevel: v || undefined }))}
            placeholder="Select seniority level"
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Industries</label>
        <div className="relative" ref={industryDropdownRef}>
          <div
            role="combobox"
            aria-expanded={industryOpen}
            aria-haspopup="listbox"
            tabIndex={0}
            onClick={() => setIndustryOpen((o) => !o)}
            className="flex flex-wrap gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 min-h-[42px] cursor-pointer focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            {(form.industries ?? []).map((value) => (
              <span
                key={value}
                className="inline-flex items-center gap-1 rounded-md bg-cyan-500/20 px-2 py-0.5 text-sm text-cyan-300"
              >
                {value}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeIndustry(value);
                  }}
                  className="hover:text-white"
                  aria-label={`Remove ${value}`}
                >
                  ×
                </button>
              </span>
            ))}
            <span className="text-slate-500 text-sm py-0.5">
              {(form.industries ?? []).length === 0 ? "Select industries…" : ""}
            </span>
          </div>
          {industryOpen && (
            <div
              role="listbox"
              className="absolute z-10 mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 shadow-lg overflow-hidden"
            >
              <input
                ref={industrySearchInputRef}
                type="text"
                value={industrySearch}
                onChange={(e) => setIndustrySearch(e.target.value)}
                placeholder="Search industries…"
                className="w-full border-0 border-b border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-0"
                onMouseDown={(e) => e.stopPropagation()}
              />
              <div className="max-h-48 overflow-auto py-1">
              {industries
                .filter((i) => !(form.industries ?? []).includes(i))
                .filter((i) =>
                  !industrySearch.trim() ||
                  i.toLowerCase().includes(industrySearch.toLowerCase().trim())
                )
                .map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="option"
                    className="w-full px-4 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 hover:text-white"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      addIndustry(value);
                    }}
                  >
                    {value}
                  </button>
                ))}
              {industries
                .filter((i) => !(form.industries ?? []).includes(i))
                .filter((i) =>
                  !industrySearch.trim() ||
                  i.toLowerCase().includes(industrySearch.toLowerCase().trim())
                ).length === 0 && (
                <div className="px-4 py-3 text-sm text-slate-500">
                  {industrySearch.trim() ? "No matches" : "All selected"}
                </div>
              )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Min experience (years)</label>
          <input
            type="number"
            min={0}
            value={form.minExperience ?? ""}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                minExperience: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Max experience (years)</label>
          <input
            type="number"
            min={0}
            value={form.maxExperience ?? ""}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                maxExperience: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Min salary</label>
          <input
            type="number"
            min={0}
            value={form.minSalary ?? ""}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                minSalary: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Max salary</label>
          <input
            type="number"
            min={0}
            value={form.maxSalary ?? ""}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                maxSalary: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Salary currency</label>
          <SearchableSelect
            options={salaryCurrencies}
            value={form.salaryCurrency ?? ""}
            onChange={(v) =>
              setForm((p) => ({
                ...p,
                salaryCurrency: v || undefined,
              }))
            }
            placeholder="Select currency"
            getLabel={friendlyCurrency}
          />
        </div>
        <div>
          <label className={labelClass}>Salary type</label>
          <SearchableSelect
            options={salaryTypes}
            value={form.salaryType ?? ""}
            onChange={(v) =>
              setForm((p) => ({
                ...p,
                salaryType: v || undefined,
              }))
            }
            placeholder="Select salary type"
            getLabel={friendlySalaryType}
          />
        </div>
        <div>
          <label className={labelClass}>Openings</label>
          <input
            type="number"
            min={1}
            value={form.openings ?? ""}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                openings: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
            className={inputClass}
          />
        </div>
        <div>
          <DeadlineCalendar
            label="Deadline"
            value={form.deadlineTime ?? ""}
            onChange={(v) => setForm((p) => ({ ...p, deadlineTime: v }))}
            placeholder="Select deadline"
          />
        </div>
      </div>

      {mode === "edit" && jobStatuses.length > 0 && (
        <div>
          <label className={labelClass}>Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={inputClass}
          >
            {jobStatuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
        >
          {loading ? "Saving…" : mode === "create" ? "Create job" : "Update job"}
        </button>
      </div>
    </form>
  );
}
