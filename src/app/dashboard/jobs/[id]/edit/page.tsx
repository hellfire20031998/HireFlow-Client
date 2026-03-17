"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getJob, updateJob } from "@/lib/job-api";
import type { JobDto, UpdateJobRequest } from "@/lib/job-types";
import { JobForm } from "@/components/job/JobForm";
import { useJobEnums, useJobHeaders } from "../../job-layout-context";

export default function EditJobPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { enums, loading: enumsLoading, error: enumsError } = useJobEnums();
  const headers = useJobHeaders();
  const [job, setJob] = useState<JobDto | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loadJob = useCallback(async () => {
    if (!id || Number.isNaN(id)) {
      setLoadError("Invalid job ID");
      return;
    }
    try {
      const res = await getJob(id, headers);
      setJob(res.job);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load job");
    }
  }, [id, headers]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  async function handleSubmit(payload: UpdateJobRequest) {
    if (!id || Number.isNaN(id)) return;
    setSubmitError(null);
    setLoading(true);
    try {
      await updateJob(id, payload, headers);
      router.push(`/dashboard/jobs/${id}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to update job");
    } finally {
      setLoading(false);
    }
  }

  if (enumsLoading) return <div className="text-slate-400">Loading…</div>;
  if (enumsError) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/jobs" className="text-cyan-400 hover:underline">
          ← Back to jobs
        </Link>
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
          {enumsError}
        </div>
      </div>
    );
  }
  if (loadError || !job) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/jobs" className="text-cyan-400 hover:underline">
          ← Back to jobs
        </Link>
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
          {loadError ?? "Job not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href={`/dashboard/jobs/${id}`} className="text-cyan-400 hover:underline">
        ← Back to job
      </Link>
      <h1 className="font-display text-2xl font-bold text-white">
        Edit job
      </h1>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <JobForm
          enums={enums}
          initialJob={job}
          mode="edit"
          onSubmit={handleSubmit}
          onCancel={() => router.push(`/dashboard/jobs/${id}`)}
          loading={loading}
          error={submitError}
        />
      </div>
    </div>
  );
}
