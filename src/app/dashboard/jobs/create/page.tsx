"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createJob } from "@/lib/job-api";
import type { CreateJobRequest, UpdateJobRequest } from "@/lib/job-types";
import { JobForm } from "@/components/job/JobForm";
import { useJobEnums, useJobHeaders } from "../job-layout-context";

export default function CreateJobPage() {
  const router = useRouter();
  const { enums, loading: enumsLoading, error: enumsError } = useJobEnums();
  const headers = useJobHeaders();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(payload: CreateJobRequest | UpdateJobRequest) {
    setError(null);
    setLoading(true);
    try {
      await createJob(payload as CreateJobRequest, headers);
      router.push("/dashboard/jobs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job");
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

  return (
    <div className="space-y-6">
      <Link href="/dashboard/jobs" className="text-cyan-400 hover:underline">
        ← Back to jobs
      </Link>
      <h1 className="font-display text-2xl font-bold text-white">
        Create job
      </h1>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <JobForm
          enums={enums}
          mode="create"
          onSubmit={handleSubmit}
          onCancel={() => router.push("/dashboard/jobs")}
          loading={loading}
          error={error}
        />
      </div>
    </div>
  );
}
