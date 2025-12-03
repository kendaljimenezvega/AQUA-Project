import { useState, useEffect } from "react";
import { useCallStore } from "@/store/useCallStore";
import { getCallById } from "@/api/calls";
import { handleApiError } from "@/api/client";
import type { Call } from "@/types";

export function useCallDetail(id: string) {
  const { setSelectedCall } = useCallStore();
  const [call, setCall] = useState<Call | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCall = async () => {
      if (!id) {
        setLoading(false);
        setError("No call ID provided");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const callData = await getCallById(id);
        setCall(callData);
        setSelectedCall(callData);
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.message || "Failed to load call details");
      } finally {
        setLoading(false);
      }
    };

    fetchCall();
  }, [id, setSelectedCall]);

  return { call, loading, error };
}
