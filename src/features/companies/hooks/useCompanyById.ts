import { useState, useEffect, useCallback } from "react";
import { getCompanyById } from "@/api/companies";
import { handleApiError } from "@/api/client";
import type { Company } from "@/types";

export function useCompanyById(id: string) {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompany = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError("No company ID provided");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log("[useCompanyById] Fetching company with ID:", id);
      const companyData = await getCompanyById(id);
      console.log("[useCompanyById] Company data received:", companyData);
      setCompany(companyData);
    } catch (err) {
      console.error("[useCompanyById] Error fetching company:", err);
      const apiError = handleApiError(err);
      setError(apiError.message || "Failed to load company details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    const fetchWithCancellation = async () => {
      if (!id) {
        if (!cancelled) {
          setLoading(false);
          setError("No company ID provided");
        }
        return;
      }

      if (!cancelled) {
        setLoading(true);
        setError(null);
      }

      try {
        console.log("[useCompanyById] Fetching company with ID:", id);
        const companyData = await getCompanyById(id);
        if (!cancelled) {
          console.log("[useCompanyById] Company data received:", companyData);
          setCompany(companyData);
        }
      } catch (err) {
        if (cancelled) return;
        console.error("[useCompanyById] Error fetching company:", err);
        const apiError = handleApiError(err);
        setError(apiError.message || "Failed to load company details");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchWithCancellation();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { company, loading, error, refetch: fetchCompany };
}

