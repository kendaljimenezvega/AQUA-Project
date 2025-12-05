import { useState, useCallback } from 'react';
import { saveQCFeedback, type QCFeedbackResult } from '@/api/calls';
import { handleApiError } from '@/api/client';

export interface UseQCFeedbackResult {
  saveFeedback: (callId: string, summary: string) => Promise<QCFeedbackResult>;
  loading: boolean;
  error: string | null;
  isEndpointAvailable: boolean;
}

/**
 * Hook for managing QC feedback operations
 * Separates API calls from UI components
 */
export function useQCFeedback(): UseQCFeedbackResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEndpointAvailable, setIsEndpointAvailable] = useState(true);

  const saveFeedback = useCallback(
    async (callId: string, summary: string): Promise<QCFeedbackResult> => {
      setLoading(true);
      setError(null);

      try {
        const result = await saveQCFeedback(callId, summary);
        setIsEndpointAvailable(true);
        return result;
      } catch (err) {
        const apiError = handleApiError(err);

        // Check if endpoint is not available (WriteNotSupportedError - 501)
        // Per AC: "If the frozen API does not expose a write endpoint, this action is hidden and considered N/A"
        if (apiError.code === 'WRITE_NOT_SUPPORTED') {
          setIsEndpointAvailable(false);
          throw apiError;
        }

        setError(apiError.message || 'Failed to save QC feedback');
        throw apiError;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    saveFeedback,
    loading,
    error,
    isEndpointAvailable,
  };
}

