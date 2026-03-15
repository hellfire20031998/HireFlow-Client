"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  getDashboardPathFromRoles,
  getDashboardPathFromUserType,
} from "@/lib/auth";

export default function DashboardPage() {
  const router = useRouter();
  const { user, roles, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    const path =
      getDashboardPathFromUserType(user?.user_type) ??
      getDashboardPathFromRoles(roles) ??
      "/dashboard/client";
    router.replace(path);
  }, [router, user?.user_type, roles, isAuthenticated, isLoading]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-slate-400">Redirecting…</div>
    </div>
  );
}
