import { useState, useEffect, useCallback } from "react";
import { useCallStore } from "@/store/useCallStore";
import { useProfileStore } from "@/store/profileStore";
import { getCallById } from "@/api/calls";
import { handleApiError } from "@/api/client";
import type { Call } from "@/types";

export function useCallDetail(id: string) {
  const { setSelectedCall } = useCallStore();
  const { selectedProfile } = useProfileStore();
  const [call, setCall] = useState<Call | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);

  const fetchCall = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError("No call ID provided");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const callData = await getCallById(id);
      // Extract request ID from API response if available
      const reqId = (callData as Call & { _requestId?: string })._requestId || null;
      setRequestId(reqId);
      setCall(callData);
      setSelectedCall(callData);
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || "Failed to load call details");
    } finally {
      setLoading(false);
    }
  }, [id, setSelectedCall]);

  useEffect(() => {
    fetchCall();
  }, [fetchCall]);

  // Auto-refresh when role/profile changes (US6 requirement)
  useEffect(() => {
    if (selectedProfile && id) {
      fetchCall();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProfile?.id, id]);

  return { call, loading, error, requestId, refetch: fetchCall };
}
