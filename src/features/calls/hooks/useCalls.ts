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
      const params: Record<string, string | number | string[]> = {};

      if (filters.companyId) params.companyId = filters.companyId;
      if (filters.projectId) params.projectId = filters.projectId;
      if (filters.agentId) params.agentId = filters.agentId;
      // Map snake_case to camelCase for BFF
      if (filters.date_from) params.dateFrom = filters.date_from;
      if (filters.date_to) params.dateTo = filters.date_to;
      // Send flagged as array for multi-select support
      if (filters.flagged && filters.flagged.length > 0) {
        params.flagged = filters.flagged;
      }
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
      const apiError = handleApiError(err);

      // Provide friendlier error messages
      let errorMessage = apiError.message;
      if (errorMessage.includes('Invalid request data') || errorMessage.includes('validation')) {
        errorMessage = 'There was a problem with the filter settings. Please try adjusting your filters.';
      } else if (errorMessage.includes('Network') || errorMessage.includes('timeout')) {
        errorMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
      } else if (errorMessage.includes('404')) {
        errorMessage = 'The calls list endpoint is not available. Please contact support.';
      } else if (!errorMessage || errorMessage === 'An unexpected error occurred') {
        errorMessage = 'Unable to load calls. Please try again or contact support if the problem persists.';
      }

      setError(errorMessage);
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
