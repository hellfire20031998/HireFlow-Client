"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getJob } from "@/lib/job-api";
import type { JobResponse } from "@/lib/job-types";
import { useAuth } from "@/contexts/AuthContext";

function formatSalary(
  minSalary?: number,
  maxSalary?: number,
  currency?: string,
  salaryType?: string
): string {
  if (minSalary == null && maxSalary == null) return "—";
  const range =
    minSalary != null && maxSalary != null
      ? `${minSalary} – ${maxSalary}`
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

  if (!currency && !typeLabel) return range;
  if (currency && !typeLabel) return `${range} ${currency}`;
  return `${range} ${currency ?? ""} ${typeLabel ? `(${typeLabel})` : ""}`;
}

export default function CandidateJobDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const { accessToken, roles } = useAuth();
  const rolesKey = roles.join(",");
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
    const headers = {
      accessToken: accessToken ?? undefined,
      roles: rolesKey ? rolesKey.split(",") : undefined,
    };
    getJob(id, headers)
      .then((res) => { if (!cancelled) setData(res); })
      .catch((err) => { if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load job"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, accessToken, rolesKey]);

  const handleApplyClick = () => {
    alert("Apply flow will be implemented once APIs are ready.");
  };

  if (loading) return <div className="text-slate-400">Loading…</div>;
  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/candidate/jobs"
          className="text-cyan-400 hover:underline"
        >
          ← Back to jobs
        </Link>
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
          {error ?? "Job not found"}
        </div>
      </div>
    );
  }

  const job = data.job as unknown as Record<string, unknown>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard/candidate/jobs"
          className="text-cyan-400 hover:underline"
        >
          ← Back to jobs
        </Link>
        <button
          type="button"
          onClick={handleApplyClick}
          className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400"
        >
          Apply for this job
        </button>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {(job.title as string) ?? "Untitled"}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {((job.tenantName as string) ?? (job.tenant_name as string))
                ? `${(job.tenantName as string) ?? (job.tenant_name as string)} · `
                : ""}
              {(job.location as string) ?? "—"}
              {((job.locationType as string) ??
                (job.location_type as string)) && (
                <>
                  {" ("}
                  {(job.locationType as string) ??
                    (job.location_type as string)}
                  {")"}
                </>
              )}
            </p>
          </div>
          <div className="text-right text-sm text-slate-300">
            <div>
              {formatSalary(
                ((job.minSalary as number) ??
                  (job.min_salary as number)) as number | undefined,
                ((job.maxSalary as number) ??
                  (job.max_salary as number)) as number | undefined,
                (job.salaryCurrency as string) ??
                  (job.salary_currency as string) ??
                  undefined,
                (job.salaryType as string) ??
                  (job.salary_type as string) ??
                  undefined
              )}
            </div>
            <div>
              {((job.minExperience as number) ??
                (job.min_experience as number) ??
                "—")}{" "}
              –{" "}
              {((job.maxExperience as number) ??
                (job.max_experience as number) ??
                "—")}{" "}
              years
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-500">Employment:</span>{" "}
            <span className="text-slate-300">
              {(job.employmentType as string) ??
                (job.employment_type as string) ??
                "—"}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Job type:</span>{" "}
            <span className="text-slate-300">
              {(job.jobType as string) ?? (job.job_type as string) ?? "—"}
            </span>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-slate-400 mb-2">
            Description
          </h2>
          <div
            className="prose prose-invert max-w-none text-slate-300"
            dangerouslySetInnerHTML={{
              __html: (job.description as string) ?? "",
            }}
          />
        </div>

        {((job.aboutRole as string) ?? (job.about_role as string)) && (
          <div>
            <h2 className="text-sm font-medium text-slate-400 mb-2">
              About the role
            </h2>
            <div
              className="prose prose-invert max-w-none text-slate-300"
              dangerouslySetInnerHTML={{
                __html:
                  (job.aboutRole as string) ?? (job.about_role as string) ?? "",
              }}
            />
          </div>
        )}

        <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-400">
            Review the details and click Apply to submit your application.
          </p>
          <button
            type="button"
            onClick={handleApplyClick}
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400"
          >
            Apply now
          </button>
        </div>
      </div>
    </div>
  );
}
