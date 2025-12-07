import { useState, useEffect, useCallback } from "react";
import { getAgentById } from "@/api/agents";
import { handleApiError } from "@/api/client";
import type { Agent } from "@/types";

export function useAgentById(id: string) {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAgent = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError("No agent ID provided");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const agentData = await getAgentById(id);
      setAgent(agentData);
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || "Failed to load agent details");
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
          setError("No agent ID provided");
        }
        return;
      }

      if (!cancelled) {
        setLoading(true);
        setError(null);
      }

      try {
        const agentData = await getAgentById(id);
        if (!cancelled) {
          setAgent(agentData);
        }
      } catch (err) {
        if (cancelled) return;
        const apiError = handleApiError(err);
        setError(apiError.message || "Failed to load agent details");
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

  return { agent, loading, error, refetch: fetchAgent };
}

