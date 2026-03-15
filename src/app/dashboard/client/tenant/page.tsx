"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TenantForm } from "@/components/tenant/TenantForm";
import { useAuth } from "@/contexts/AuthContext";
import {
  getDashboardPathFromRoles,
  getDashboardPathFromUserType,
} from "@/lib/auth";

export default function ClientTenantPage() {
  const router = useRouter();
  const { user, roles, accessToken, isAuthenticated, isLoading, updateUser } =
    useAuth();

  const isClient =
    user?.user_type?.toUpperCase() === "CLIENT" ||
    (roles.length > 0 && roles[0].toUpperCase().startsWith("CLIENT"));

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user || !accessToken) {
      router.replace("/login");
      return;
    }
    if (!isClient) {
      const path =
        getDashboardPathFromUserType(user.user_type) ??
        getDashboardPathFromRoles(roles) ??
        "/dashboard/client";
      router.replace(path);
    }
  }, [isLoading, isAuthenticated, user, accessToken, isClient, roles, router]);

  if (isLoading || !isAuthenticated || !user || !accessToken || !isClient) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="text-slate-400">Loading…</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <TenantForm
        user={user}
        accessToken={accessToken}
        onSkip={() => router.push("/dashboard/client")}
        onProceed={(updatedUser) => {
          if (updatedUser) updateUser(updatedUser);
          router.push("/dashboard/client");
        }}
      />
    </div>
  );
}
