/**
 * Pure functions for score calculations
 * These functions have no side effects and can be easily tested
 */

import type { Call, ScoreCard } from '@/types';

export interface ScoreCalculationResult {
  aiScore: number;
  finalScore: number;
  confidence: number;
  isOverridden: boolean;
  totalScore: number;
  maxScore: number;
}

/**
 * Calculate scores from scorecard data
 * Returns calculated scores with fallback to API-provided scores
 */
export function calculateScores(call: Call): ScoreCalculationResult {
  const scoreCard = call.scoreCard || { groups: [] };
  const groups = scoreCard.groups || [];

  // Calculate total and max scores from scorecard
  const totalScore = groups.reduce(
    (total, group) =>
      total + (group.questions || []).reduce((sum, q) => sum + q.score, 0),
    0
  );

  const maxScore = groups.reduce(
    (total, group) =>
      total + (group.questions || []).reduce((sum, q) => sum + q.maxPoint, 0),
    0
  );

  // Use scores from API if available, otherwise calculate
  const aiScore =
    call.scores?.aiScore ??
    (maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0);

  const finalScore = call.scores?.finalScore ?? aiScore;
  const confidence = call.scores?.confidence ?? 0.83;

  const isOverridden =
    finalScore !== null && finalScore !== aiScore && finalScore !== undefined;

  return {
    aiScore,
    finalScore,
    confidence,
    isOverridden,
    totalScore,
    maxScore,
  };
}

export interface ScoreOverrideCalculationParams {
  overrideType: 'increase' | 'decrease' | 'set';
  groupCurrentScore: number;
  groupMaxScore: number;
  newScore: number;
  currentFinalScore: number;
  currentAiScore: number;
  allGroups: ScoreCard['groups'];
}

/**
 * Calculate final score after override
 * Pure function for score override calculations
 */
export function calculateScoreOverride(
  params: ScoreOverrideCalculationParams
): number {
  const {
    overrideType,
    groupCurrentScore,
    groupMaxScore,
    newScore,
    currentFinalScore,
    currentAiScore,
    allGroups,
  } = params;

  const scoreNum = Number(newScore);
  let calculatedFinalScore = currentFinalScore;

  if (overrideType === 'increase') {
    const scoreDiff = scoreNum - groupCurrentScore;
    const proportionalDiff =
      groupMaxScore > 0 ? (scoreDiff / groupMaxScore) * 100 : 0;
    calculatedFinalScore = Math.min(
      100,
      Math.max(0, currentFinalScore + proportionalDiff)
    );
  } else if (overrideType === 'decrease') {
    const scoreDiff = groupCurrentScore - scoreNum;
    const proportionalDiff =
      groupMaxScore > 0 ? (scoreDiff / groupMaxScore) * 100 : 0;
    calculatedFinalScore = Math.min(
      100,
      Math.max(0, currentFinalScore - proportionalDiff)
    );
  } else {
    // 'set' type - calculate based on group weight
    const groupPercentage =
      groupMaxScore > 0 ? (scoreNum / groupMaxScore) * 100 : 0;
    const totalMaxScore = allGroups.reduce(
      (total, g) =>
        total + g.questions.reduce((sum, q) => sum + q.maxPoint, 0),
      0
    );
    const groupWeight = totalMaxScore > 0 ? groupMaxScore / totalMaxScore : 0;
    const currentGroupPercentage =
      groupMaxScore > 0 ? (groupCurrentScore / groupMaxScore) * 100 : 0;
    const adjustment =
      (groupPercentage - currentGroupPercentage) * groupWeight;
    calculatedFinalScore = Math.min(
      100,
      Math.max(0, Math.round(currentAiScore + adjustment))
    );
  }

  return Math.round(calculatedFinalScore);
}


