"use client";

import { createContext, useContext, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { EnumsResponse } from "@/lib/job-types";
import type { JobRequestHeaders } from "@/lib/job-api";

export const JobEnumsContext = createContext<{
  enums: EnumsResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
} | null>(null);

export function useJobEnums() {
  const ctx = useContext(JobEnumsContext);
  if (!ctx) throw new Error("useJobEnums must be used within JobsLayout");
  return ctx;
}

export function useJobHeaders(): JobRequestHeaders {
  const { roles, accessToken } = useAuth();
  const rolesKey = roles.join(",");
  return useMemo(
    (): JobRequestHeaders => ({
      accessToken: accessToken ?? undefined,
      roles: rolesKey ? rolesKey.split(",") : undefined,
    }),
    [accessToken, rolesKey]
  );
}
