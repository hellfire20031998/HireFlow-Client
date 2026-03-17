"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getAllJobs,
  getAllJobsByCreator,
  getAllJobsByTenant,
} from "@/lib/job-api";
import type { JobResponse } from "@/lib/job-types";
import { useAuth } from "@/contexts/AuthContext";
import { useJobHeaders } from "./job-layout-context";

function formatDate(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function getJobDisplay(job: JobResponse["job"]) {
  const j = job as unknown as Record<string, unknown>;
  return {
    title: (j.title as string) ?? "",
    status: (j.status as string) ?? "—",
    department: (j.department as string) ?? "—",
    location: (j.location as string) ?? "—",
    locationType: (j.locationType as string) ?? (j.location_type as string) ?? "—",
    minSalary: (j.minSalary as number) ?? (j.min_salary as number) ?? undefined,
    maxSalary: (j.maxSalary as number) ?? (j.max_salary as number) ?? undefined,
    salaryCurrency:
      (j.salaryCurrency as string) ?? (j.salary_currency as string) ?? undefined,
    salaryType:
      (j.salaryType as string) ?? (j.salary_type as string) ?? undefined,
    createdAt: (j.createdAt as string) ?? (j.created_at as string),
  };
}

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

  const parts = [];
  parts.push(range);
  if (currency) parts.push(currency);
  if (typeLabel) parts.push(typeLabel);
  return parts.join(" · ");
}

const isClient = (user: { user_type?: string } | null) =>
  user?.user_type === "CLIENT";

export default function JobsListPage() {
  const { user } = useAuth();
  const headers = useJobHeaders();
  const [jobs, setJobs] = useState<JobResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const clientUser = isClient(user);
  const [filter, setFilter] = useState<"all" | "creator" | "tenant">(
    clientUser ? "tenant" : "all"
  );

  useEffect(() => {
    if (clientUser && filter === "all") setFilter("tenant");
  }, [clientUser, filter]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        let list: JobResponse[];
        if (filter === "creator" && user?.id) {
          list = await getAllJobsByCreator(user.id, headers);
        } else if (filter === "tenant" && user?.tenant?.id) {
          list = await getAllJobsByTenant(user.tenant.id, headers);
        } else if (!clientUser) {
          list = await getAllJobs(headers);
        } else {
          list = [];
        }
        if (!cancelled) setJobs(list);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load jobs");
          setJobs([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, clientUser, user?.id, user?.tenant?.id, headers.accessToken]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-white">Jobs</h1>
        <div className="flex items-center gap-3">
          {clientUser ? (
            <div
              role="group"
              aria-label="Filter jobs"
              className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5"
            >
              <button
                type="button"
                onClick={() => setFilter("tenant")}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  filter === "tenant"
                    ? "bg-cyan-500 text-slate-950"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                By tenant
              </button>
              <button
                type="button"
                onClick={() => setFilter("creator")}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  filter === "creator"
                    ? "bg-cyan-500 text-slate-950"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                Created by me
              </button>
            </div>
          ) : (
            <select
              value={filter}
              onChange={(e) =>
                setFilter(e.target.value as "all" | "creator" | "tenant")
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            >
              <option value="all">All jobs</option>
              <option value="creator">Created by me</option>
              <option value="tenant">By tenant</option>
            </select>
          )}
          <Link
            href="/dashboard/jobs/create"
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400"
          >
            Create job
          </Link>
        </div>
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
          No jobs found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-800/50">
                <th className="px-4 py-3 font-medium text-slate-300">Title</th>
                <th className="px-4 py-3 font-medium text-slate-300">Status</th>
                <th className="px-4 py-3 font-medium text-slate-300">Department</th>
                <th className="px-4 py-3 font-medium text-slate-300">Location</th>
                <th className="px-4 py-3 font-medium text-slate-300">Salary</th>
                <th className="px-4 py-3 font-medium text-slate-300">Created</th>
                <th className="px-4 py-3 font-medium text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((item) => {
                const d = getJobDisplay(item.job);
                const id = item.job.id;
                return (
                  <tr
                    key={id}
                    className="border-b border-slate-800 hover:bg-slate-800/30"
                  >
                    <td className="px-4 py-3 font-medium text-white">
                      {d.title}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{d.status}</td>
                    <td className="px-4 py-3 text-slate-300">{d.department}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {d.location} {d.locationType ? `(${d.locationType})` : ""}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {formatSalaryShort(
                        d.minSalary,
                        d.maxSalary,
                        d.salaryCurrency,
                        d.salaryType
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {formatDate(d.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/jobs/${id}`}
                        className="text-cyan-400 hover:text-cyan-300"
                      >
                        View
                      </Link>
                      {" · "}
                      <Link
                        href={`/dashboard/jobs/${id}/edit`}
                        className="text-cyan-400 hover:text-cyan-300"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
