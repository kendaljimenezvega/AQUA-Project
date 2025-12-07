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
      console.log("[useAgentById] Fetching agent with ID:", id);
      const agentData = await getAgentById(id);
      console.log("[useAgentById] Agent data received:", agentData);
      setAgent(agentData);
    } catch (err) {
      console.error("[useAgentById] Error fetching agent:", err);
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
        console.log("[useAgentById] Fetching agent with ID:", id);
        const agentData = await getAgentById(id);
        if (!cancelled) {
          console.log("[useAgentById] Agent data received:", agentData);
          setAgent(agentData);
        }
      } catch (err) {
        if (cancelled) return;
        console.error("[useAgentById] Error fetching agent:", err);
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

