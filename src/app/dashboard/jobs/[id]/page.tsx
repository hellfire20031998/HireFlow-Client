"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getJob } from "@/lib/job-api";
import type { JobResponse } from "@/lib/job-types";
import { useJobHeaders } from "../job-layout-context";

function formatDate(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function formatSalary(
  minSalary?: number,
  maxSalary?: number,
  currency?: string | null,
  salaryType?: string | null
): string {
  if (minSalary == null && maxSalary == null) return "—";
  const range =
    minSalary != null && maxSalary != null
      ? `${minSalary} – ${maxSalary}`
      : minSalary != null
      ? `${minSalary}`
      : `${maxSalary}`;

  const currencyLabel = currency ?? "";
  let typeLabel = "";
  switch (salaryType) {
    case "PER_MONTH":
      typeLabel = "Per month";
      break;
    case "PER_ANNUM":
      typeLabel = "Per annum";
      break;
    case "ONE_TIME":
      typeLabel = "One time";
      break;
    default:
      typeLabel = "";
  }

  if (!currencyLabel && !typeLabel) return range;
  if (currencyLabel && !typeLabel) return `${range} ${currencyLabel}`;
  return `${range} ${currencyLabel} (${typeLabel})`;
}

export default function JobDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const headers = useJobHeaders();
  const [data, setData] = useState<JobResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || Number.isNaN(id)) {
      setError("Invalid job ID");
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getJob(id, headers)
      .then((res) => { if (!cancelled) setData(res); })
      .catch((err) => { if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load job"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, headers.accessToken]);

  if (loading) return <div className="text-slate-400">Loading…</div>;
  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/jobs" className="text-cyan-400 hover:underline">
          ← Back to jobs
        </Link>
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
          {error ?? "Job not found"}
        </div>
      </div>
    );
  }

  const job = data.job as unknown as Record<string, unknown>;
  const skills = data.skills ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/dashboard/jobs" className="text-cyan-400 hover:underline">
          ← Back to jobs
        </Link>
        <Link
          href={`/dashboard/jobs/${id}/edit`}
          className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400"
        >
          Edit job
        </Link>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 space-y-6">
        <h1 className="font-display text-2xl font-bold text-white">
          {(job.title as string) ?? "Untitled"}
        </h1>
        <p className="text-sm text-slate-400">
          Status:{" "}
          <span className="text-slate-300">{(job.status as string) ?? "—"}</span>
          {" · "}
          Department:{" "}
          <span className="text-slate-300">
            {(job.department as string) ?? "—"}
          </span>
          {" · "}
          Location:{" "}
          <span className="text-slate-300">
            {(job.location as string) ?? "—"}
          </span>
          {(((job.locationType as string) ??
            (job.location_type as string)) && (
            <> ({(job.locationType as string) ?? (job.location_type as string)})</>
          ))}
        </p>

        <div>
          <h2 className="text-sm font-medium text-slate-400 mb-2">Description</h2>
          <p className="text-slate-300 whitespace-pre-wrap">
            {(job.description as string) ?? "—"}
          </p>
        </div>

        {((job.aboutRole as string) ?? (job.about_role as string)) && (
          <div>
            <h2 className="text-sm font-medium text-slate-400 mb-2">About the role</h2>
            <p className="text-slate-300 whitespace-pre-wrap">
              {(job.aboutRole as string) ?? (job.about_role as string)}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-500">Job type:</span>{" "}
            <span className="text-slate-300">
              {(job.jobType as string) ?? (job.job_type as string) ?? "—"}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Employment:</span>{" "}
            <span className="text-slate-300">
              {(job.employmentType as string) ??
                (job.employment_type as string) ??
                "—"}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Seniority:</span>{" "}
            <span className="text-slate-300">
              {(job.seniorityLevel as string) ??
                (job.seniority_level as string) ??
                "—"}
            </span>
          </div>
          <div><span className="text-slate-500">Openings:</span> <span className="text-slate-300">{(job.openings as number) ?? "—"}</span></div>
          <div>
            <span className="text-slate-500">Experience:</span>{" "}
            <span className="text-slate-300">
              {((job.minExperience as number) ??
                (job.min_experience as number) ??
                "—")}{" "}
              –{" "}
              {((job.maxExperience as number) ??
                (job.max_experience as number) ??
                "—")}{" "}
              years
            </span>
          </div>
          <div>
            <span className="text-slate-500">Salary:</span>{" "}
            <span className="text-slate-300">
              {formatSalary(
                ((job.minSalary as number) ??
                  (job.min_salary as number)) as number | undefined,
                ((job.maxSalary as number) ??
                  (job.max_salary as number)) as number | undefined,
                (job.salaryCurrency as string) ??
                  (job.salary_currency as string) ??
                  null,
                (job.salaryType as string) ??
                  (job.salary_type as string) ??
                  null
              )}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Salary currency:</span>{" "}
            <span className="text-slate-300">
              {(job.salaryCurrency as string) ??
                (job.salary_currency as string) ??
                "—"}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Salary type:</span>{" "}
            <span className="text-slate-300">
              {(() => {
                const raw =
                  (job.salaryType as string) ??
                  (job.salary_type as string) ??
                  "";
                switch (raw) {
                  case "PER_MONTH":
                    return "Per month";
                  case "PER_ANNUM":
                    return "Per annum";
                  case "ONE_TIME":
                    return "One time";
                  default:
                    return raw || "—";
                }
              })()}
            </span>
          </div>
          <div><span className="text-slate-500">Deadline:</span> <span className="text-slate-300">{formatDate((job.deadlineTime as string) ?? (job.deadline_time as string))}</span></div>
          <div><span className="text-slate-500">Created by:</span> <span className="text-slate-300">{(job.createdByName as string) ?? (job.created_by_name as string) ?? "—"}</span></div>
        </div>

        {Array.isArray(job.industries) && (job.industries as string[]).length > 0 && (
          <div>
            <h2 className="text-sm font-medium text-slate-400 mb-2">Industries</h2>
            <p className="text-slate-300">{(job.industries as string[]).join(", ")}</p>
          </div>
        )}

        {skills.length > 0 && (
          <div>
            <h2 className="text-sm font-medium text-slate-400 mb-2">Skills</h2>
            <ul className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <li
                  key={s.id}
                  className="rounded-md bg-slate-700 px-2 py-1 text-sm text-slate-200"
                >
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
