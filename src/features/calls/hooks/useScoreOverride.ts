import { useState, useCallback } from 'react';
import { calculateScoreOverride, calculateScores } from '@/lib/score-calculations';
import type { Call } from '@/types';

export interface UseScoreOverrideParams {
  call: Call;
  overrideType: 'increase' | 'decrease' | 'set';
  selectedGroupId: string;
  newScore: number;
  reason?: string;
}

export interface ScoreOverrideResult {
  callId: string;
  aiScore: number;
  finalScore: number;
  isOverridden: boolean;
  overriddenAt: string;
  overriddenBy: string;
}

export interface UseScoreOverrideResult {
  overrideScore: (params: UseScoreOverrideParams) => Promise<ScoreOverrideResult>;
  loading: boolean;
  error: string | null;
  isEndpointAvailable: boolean;
}

/**
 * Hook for managing score override operations
 * MVP: Works purely on frontend - stores override in component state only
 * No API calls - all calculations and storage happen locally
 */
export function useScoreOverride(): UseScoreOverrideResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Always available for MVP - frontend-only implementation
  const isEndpointAvailable = true;

  const overrideScoreValue = useCallback(
    async (params: UseScoreOverrideParams): Promise<ScoreOverrideResult> => {
      setLoading(true);
      setError(null);

      try {
        const { call, overrideType, selectedGroupId, newScore } = params;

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

        // Return result locally without API call
        // The override will be stored in component state via onScoreOverrideSaved callback
        const result: ScoreOverrideResult = {
          callId: call.callId || call.id,
          aiScore: currentScores.aiScore,
          finalScore: calculatedFinalScore,
          isOverridden: true,
          overriddenAt: new Date().toISOString(),
          overriddenBy: 'current-user', // Local override, no user ID needed for MVP
        };

        return result;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to override score';
        setError(errorMessage);
        throw new Error(errorMessage);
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


