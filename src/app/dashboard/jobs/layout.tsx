"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getJobEnums } from "@/lib/job-api";
import type { EnumsResponse } from "@/lib/job-types";
import type { JobRequestHeaders } from "@/lib/job-api";

const JobEnumsContext = createContext<{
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
  return useMemo(
    (): JobRequestHeaders => ({
      accessToken: accessToken ?? undefined,
      roles: roles.length > 0 ? roles : undefined,
    }),
    [accessToken, roles.length, roles.join(",")]
  );
}

export default function JobsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { accessToken } = useAuth();
  const [enums, setEnums] = useState<EnumsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEnums = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getJobEnums({
        accessToken: accessToken ?? undefined,
      });
      setEnums(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load enums");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchEnums();
  }, [fetchEnums]);

  return (
    <JobEnumsContext.Provider
      value={{ enums, loading, error, refetch: fetchEnums }}
    >
      {children}
    </JobEnumsContext.Provider>
  );
}
