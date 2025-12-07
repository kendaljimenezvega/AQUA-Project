import { useState, useEffect, useCallback, useRef } from "react";
import { getCompanyById } from "@/api/companies";
import { handleApiError } from "@/api/client";
import type { Company } from "@/types";

export function useCompanyById(id: string) {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latestRequestRef = useRef(0);
  const isMountedRef = useRef(true);

  const safeUpdate = useCallback((requestId: number, updater: () => void) => {
    if (!isMountedRef.current) return;
    if (requestId !== latestRequestRef.current) return;
    updater();
  }, []);

  const fetchCompany = useCallback(async () => {
    const requestId = ++latestRequestRef.current;

    if (!id) {
      safeUpdate(requestId, () => {
        setLoading(false);
        setError("No company ID provided");
      });
      return;
    }

    safeUpdate(requestId, () => {
      setLoading(true);
      setError(null);
    });

    try {
      const companyData = await getCompanyById(id);
      safeUpdate(requestId, () => {
        setCompany(companyData);
      });
    } catch (err) {
      const apiError = handleApiError(err);
      safeUpdate(requestId, () => {
        setError(apiError.message || "Failed to load company details");
      });
    } finally {
      safeUpdate(requestId, () => {
        setLoading(false);
      });
    }
  }, [id, safeUpdate]);

  useEffect(() => {
    fetchCompany();
  }, [fetchCompany]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return { company, loading, error, refetch: fetchCompany };
}

