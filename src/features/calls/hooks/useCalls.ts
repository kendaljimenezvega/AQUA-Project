import { useEffect, useCallback } from "react";
import { useCallStore } from "@/store/useCallStore";
import { useProfileStore } from "@/store/profileStore";
import { handleApiError, apiClient } from "@/api/client";
import { mapCallListItemToCallRecord } from "@/lib/call-mappers";
import type { CallRecord } from "@/lib/call-mappers";
import { buildQueryString } from "@/lib/api-helpers";
import type { CallsListResponse } from "@/types/call";
import type { Call } from "@/types";

export function useCalls() {
  const {
    calls,
    filters,
    loading,
    error,
    meta,
    setCalls,
    setMeta,
    setLoading,
    setError,
  } = useCallStore();
  const { selectedProfile } = useProfileStore();

  const fetchCalls = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Build query params matching BFF expectations (camelCase)
      const params: Record<string, string | number> = {};

      if (filters.companyId) params.companyId = filters.companyId;
      if (filters.projectId) params.projectId = filters.projectId;
      if (filters.agentId) params.agentId = filters.agentId;
      // Map snake_case to camelCase for BFF
      if (filters.date_from) params.dateFrom = filters.date_from;
      if (filters.date_to) params.dateTo = filters.date_to;
      if (filters.flagged) params.flagged = filters.flagged;
      if (filters.page) params.page = filters.page;
      // Map page_size to pageSize for BFF
      if (filters.page_size) params.pageSize = filters.page_size;
      if (filters.sortBy) params.sortBy = filters.sortBy;
      if (filters.sortOrder) params.sortOrder = filters.sortOrder;

      const queryString = buildQueryString(params);

      // Call BFF endpoint to get full response with meta
      // apiClient already has baseURL configured, so just use the path
      const response = await apiClient.get<CallsListResponse>(
        `/api/v1/calls${queryString}`
      );

      // Extract data and meta from BFF response
      // Response structure: { data: { data: CallListItem[], meta: {...} } }
      const bffResponse = response.data;

      // Debug logging
      console.log("BFF Response:", bffResponse);

      // Validate response structure
      if (!bffResponse) {
        throw new Error(
          "Invalid response from server: response data is missing"
        );
      }

      // Handle empty data gracefully - empty array is perfectly fine!
      const callsData = Array.isArray(bffResponse.data) ? bffResponse.data : [];
      const metaData = bffResponse.meta || {
        count: callsData.length,
        page: filters.page || 1,
        pageSize: filters.page_size || 20,
        totalPages: Math.ceil(callsData.length / (filters.page_size || 20)),
      };

      // Map BFF CallListItem[] to CallRecord[] for the table
      // Empty array is fine - map will return empty array, no error
      const mappedCalls = callsData.map(mapCallListItemToCallRecord);

      // Store calls and meta
      setCalls(mappedCalls as unknown as Call[]);
      setMeta(metaData);
    } catch (err) {
      // Enhanced error logging
      console.error("Error fetching calls:", err);
      const errorResponse =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: unknown } })?.response?.data
          : undefined;
      console.error("Error details:", {
        message: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
        response: errorResponse,
      });
      const apiError = handleApiError(err);
      setError(apiError.message);
      setCalls([]); // Set empty array on error
      setMeta({
        count: 0,
        page: filters.page || 1,
        pageSize: filters.page_size || 20,
        totalPages: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [filters, setCalls, setMeta, setLoading, setError]);

  useEffect(() => {
    fetchCalls();
  }, [fetchCalls]);

  // Auto-refresh when role/profile changes (US6 requirement)
  useEffect(() => {
    if (selectedProfile) {
      fetchCalls();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProfile?.id]);

  return {
    calls: calls as unknown as CallRecord[], // Cast for type compatibility
    loading,
    error,
    meta,
    refetch: fetchCalls,
  };
}
