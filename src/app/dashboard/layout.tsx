"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getRolePrefix } from "@/lib/auth";
import type { RolePrefix } from "@/lib/auth";

const VALID_PREFIXES: RolePrefix[] = ["SYSTEM", "CLIENT", "CANDIDATE", "INTERVIEWER"];

function getPrefixFromUser(user: { user_type?: string } | null, roles: string[]): RolePrefix | null {
  const ut = user?.user_type?.toUpperCase();
  if (ut && VALID_PREFIXES.includes(ut as RolePrefix)) return ut as RolePrefix;
  return roles.length ? getRolePrefix(roles[0]) : null;
}

const DASHBOARD_LINKS: { prefix: RolePrefix; label: string; path: string }[] = [
  { prefix: "SYSTEM", label: "System", path: "/dashboard/system" },
  { prefix: "CLIENT", label: "Client", path: "/dashboard/client" },
  { prefix: "CLIENT", label: "Company details", path: "/dashboard/client/tenant" },
  { prefix: "SYSTEM", label: "Jobs", path: "/dashboard/jobs" },
  { prefix: "CLIENT", label: "Jobs", path: "/dashboard/jobs" },
  { prefix: "CANDIDATE", label: "Candidate", path: "/dashboard/candidate" },
  { prefix: "CANDIDATE", label: "Jobs", path: "/dashboard/candidate/jobs" },
  { prefix: "INTERVIEWER", label: "Interviewer", path: "/dashboard/interviewer" },
  { prefix: "INTERVIEWER", label: "Video Interview", path: "/interview" },
  { prefix: "CLIENT", label: "Video Interview", path: "/interview" },
  { prefix: "CANDIDATE", label: "Video Interview", path: "/interview" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, roles, isAuthenticated, isLoading, logout } = useAuth();

  const currentPrefix = useMemo(
    () => getPrefixFromUser(user, roles),
    [user, roles]
  );

  const requiredPrefix: RolePrefix | null = useMemo(() => {
    if (pathname.startsWith("/dashboard/system")) return "SYSTEM";
    if (pathname.startsWith("/dashboard/client")) return "CLIENT";
    if (pathname.startsWith("/dashboard/candidate")) return "CANDIDATE";
    if (pathname.startsWith("/dashboard/interviewer")) return "INTERVIEWER";
    return null;
  }, [pathname]);

  const isJobsRoute = pathname.startsWith("/dashboard/jobs");
  const canAccessJobs = currentPrefix === "CLIENT" || currentPrefix === "SYSTEM";

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }
    if (isJobsRoute && !canAccessJobs) {
      window.location.href = "/dashboard";
      return;
    }
    if (requiredPrefix && currentPrefix && requiredPrefix !== currentPrefix) {
      window.location.href = "/dashboard";
    }
  }, [isAuthenticated, isLoading, requiredPrefix, currentPrefix, isJobsRoute, canAccessJobs]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400">Loading…</div>
      </div>
    );
  }

  const displayName =
    user?.first_name && user?.last_name
      ? `${user.first_name} ${user.last_name}`
      : user?.username ?? "User";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <Link
          href="/"
          className="font-display text-xl font-bold text-white p-6 border-b border-slate-800 hover:text-cyan-400 transition-colors"
        >
          HireFlow
        </Link>
        <nav className="p-4 space-y-1">
          {DASHBOARD_LINKS.filter(
            ({ prefix }) => !currentPrefix || prefix === currentPrefix
          ).map(({ path, label, prefix }) => {
            const isActive =
              pathname === path ||
              pathname.startsWith(path + "/");
            return (
              <Link
                key={`${path}-${prefix}`}
                href={path}
                className={`block rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-cyan-500/20 text-cyan-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top navbar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/30 flex items-center justify-between px-6 shrink-0">
          <div className="text-sm text-slate-400">
            {currentPrefix && (
              <span className="font-medium text-slate-300">
                {currentPrefix}
              </span>
            )}{" "}
            dashboard
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">{displayName}</span>
            <button
              type="button"
              onClick={() => logout()}
              className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
