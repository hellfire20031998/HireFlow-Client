"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllJobs } from "@/lib/job-api";
import type { JobResponse } from "@/lib/job-types";
import { useAuth } from "@/contexts/AuthContext";

function formatSalaryShort(
  minSalary?: number,
  maxSalary?: number,
  currency?: string,
  salaryType?: string
): string {
  if (minSalary == null && maxSalary == null) return "—";
  const range =
    minSalary != null && maxSalary != null
      ? `${minSalary}–${maxSalary}`
      : minSalary != null
      ? `${minSalary}`
      : `${maxSalary}`;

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

  const parts = [range];
  if (currency) parts.push(currency);
  if (typeLabel) parts.push(typeLabel);
  return parts.join(" · ");
}

function getJobDisplay(job: JobResponse["job"]) {
  const j = job as unknown as Record<string, unknown>;
  return {
    title: (j.title as string) ?? "",
    organization:
      (j.tenantName as string) ??
      (j.tenant_name as string) ??
      undefined,
    location: (j.location as string) ?? "—",
    locationType:
      (j.locationType as string) ?? (j.location_type as string) ?? "—",
    employmentType:
      (j.employmentType as string) ??
      (j.employment_type as string) ??
      "—",
    minSalary:
      (j.minSalary as number) ?? (j.min_salary as number) ?? undefined,
    maxSalary:
      (j.maxSalary as number) ?? (j.max_salary as number) ?? undefined,
    salaryCurrency:
      (j.salaryCurrency as string) ??
      (j.salary_currency as string) ??
      undefined,
    salaryType:
      (j.salaryType as string) ?? (j.salary_type as string) ?? undefined,
  };
}

export default function CandidateJobsListPage() {
  const { accessToken, roles } = useAuth();
  const rolesKey = roles.join(",");
  const [jobs, setJobs] = useState<JobResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const headers = {
      accessToken: accessToken ?? undefined,
      roles: rolesKey ? rolesKey.split(",") : undefined,
    };
    getAllJobs(headers)
      .then((list) => { if (!cancelled) setJobs(list); })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load jobs");
          setJobs([]);
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [accessToken, rolesKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-white">
          Jobs for you
        </h1>
        <p className="text-sm text-slate-400">
          Browse open roles and apply directly.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-slate-400">Loading jobs…</div>
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-slate-400">
          No jobs available yet. Check back soon.
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((item) => {
            const d = getJobDisplay(item.job);
            const id = item.job.id;
            return (
              <Link
                key={id}
                href={`/dashboard/candidate/jobs/${id}`}
                className="block rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-4 hover:border-cyan-500/60 hover:bg-slate-900 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-medium text-white">{d.title}</h2>
                    <p className="text-sm text-slate-400">
                      {d.organization ? `${d.organization} · ` : ""}{d.location}
                      {d.locationType ? ` (${d.locationType})` : ""}
                    </p>
                    <p className="text-sm text-slate-400">
                      {d.employmentType} ·{" "}
                      {formatSalaryShort(
                        d.minSalary,
                        d.maxSalary,
                        d.salaryCurrency,
                        d.salaryType
                      )}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                      View details
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
