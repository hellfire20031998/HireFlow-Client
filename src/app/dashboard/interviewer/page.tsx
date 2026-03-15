"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getRolePrefix } from "@/lib/auth";

export default function DashboardInterviewerPage() {
  const { user, roles } = useAuth();
  const roleLabel = roles[0] ?? "INTERVIEWER";
  const prefix = getRolePrefix(roleLabel) ?? "INTERVIEWER";
  const displayName =
    user?.first_name && user?.last_name
      ? `${user.first_name} ${user.last_name}`
      : user?.username ?? "User";

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white">
        Welcome, {displayName}
      </h1>
      <p className="mt-2 text-slate-400">
        You are signed in as <span className="font-medium text-slate-300">{prefix}</span>.
        This is the interviewer dashboard placeholder.
      </p>
      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="font-display text-lg font-semibold text-white">
          Interviewer dashboard
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Scheduled interviews and evaluation tools will be available here.
        </p>
      </div>
    </div>
  );
}
