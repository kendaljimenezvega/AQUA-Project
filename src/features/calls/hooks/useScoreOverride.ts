import { useState, useCallback } from 'react';
import { overrideScore, type ScoreOverrideResult } from '@/api/calls';
import { handleApiError } from '@/api/client';
import { calculateScoreOverride, calculateScores } from '@/lib/score-calculations';
import type { Call } from '@/types';

export interface UseScoreOverrideParams {
  call: Call;
  overrideType: 'increase' | 'decrease' | 'set';
  selectedGroupId: string;
  newScore: number;
  reason?: string;
}

export interface UseScoreOverrideResult {
  overrideScore: (params: UseScoreOverrideParams) => Promise<ScoreOverrideResult>;
  loading: boolean;
  error: string | null;
  isEndpointAvailable: boolean;
}

/**
 * Hook for managing score override operations
 * Separates API calls and business logic from UI components
 */
export function useScoreOverride(): UseScoreOverrideResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEndpointAvailable, setIsEndpointAvailable] = useState(true);

  const overrideScoreValue = useCallback(
    async (params: UseScoreOverrideParams): Promise<ScoreOverrideResult> => {
      setLoading(true);
      setError(null);

      try {
        const { call, overrideType, selectedGroupId, newScore, reason } = params;

        // Find selected group
        const scoreCard = call.scoreCard || { groups: [] };
        const groups = scoreCard.groups || [];
        const selectedGroup = groups.find(
          (g) => g.groupId.toString() === selectedGroupId
        );

        if (!selectedGroup) {
          throw new Error('Selected group not found');
        }

        // Calculate current group score
        const groupCurrentScore = selectedGroup.questions.reduce(
          (sum, q) => sum + q.score,
          0
        );
        const groupMaxScore = selectedGroup.questions.reduce(
          (sum, q) => sum + q.maxPoint,
          0
        );

        // Get current scores using utility function
        const currentScores = calculateScores(call);

        // Calculate new final score using utility function
        const calculatedFinalScore = calculateScoreOverride({
          overrideType,
          groupCurrentScore,
          groupMaxScore,
          newScore,
          currentFinalScore: currentScores.finalScore,
          currentAiScore: currentScores.aiScore,
          allGroups: groups,
        });

        // Call API to save override
        const result = await overrideScore(
          call.callId || call.id,
          calculatedFinalScore,
          reason?.trim() || undefined
        );

        setIsEndpointAvailable(true);
        return result;
      } catch (err) {
        const apiError = handleApiError(err);

        // Check if endpoint is not available
        if (apiError.code === 'WRITE_NOT_SUPPORTED') {
          setIsEndpointAvailable(false);
          throw apiError;
        }

        setError(apiError.message || 'Failed to override score');
        throw apiError;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    overrideScore: overrideScoreValue,
    loading,
    error,
    isEndpointAvailable,
  };
}


