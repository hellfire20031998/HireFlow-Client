"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getJobEnums } from "@/lib/job-api";
import type { EnumsResponse } from "@/lib/job-types";
import { JobEnumsContext } from "./job-layout-context";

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
