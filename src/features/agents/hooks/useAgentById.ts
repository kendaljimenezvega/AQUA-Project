import { useState, useEffect, useCallback, useRef } from "react";
import { getAgentById } from "@/api/agents";
import { handleApiError } from "@/api/client";
import type { Agent } from "@/types";

export function useAgentById(id: string) {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latestRequestRef = useRef(0);
  const isMountedRef = useRef(true);

  const safeUpdate = useCallback((requestId: number, updater: () => void) => {
    if (!isMountedRef.current) return;
    if (requestId !== latestRequestRef.current) return;
    updater();
  }, []);

  const fetchAgent = useCallback(async () => {
    const requestId = ++latestRequestRef.current;

    if (!id) {
      safeUpdate(requestId, () => {
        setLoading(false);
        setError("No agent ID provided");
      });
      return;
    }

    safeUpdate(requestId, () => {
      setLoading(true);
      setError(null);
    });

    try {
      const agentData = await getAgentById(id);
      safeUpdate(requestId, () => {
        setAgent(agentData);
      });
    } catch (err) {
      const apiError = handleApiError(err);
      safeUpdate(requestId, () => {
        setError(apiError.message || "Failed to load agent details");
      });
    } finally {
      safeUpdate(requestId, () => {
        setLoading(false);
      });
    }
  }, [id, safeUpdate]);

  useEffect(() => {
    fetchAgent();
  }, [fetchAgent]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return { agent, loading, error, refetch: fetchAgent };
}

