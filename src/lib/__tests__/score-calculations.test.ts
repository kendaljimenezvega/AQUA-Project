import { describe, it, expect } from 'vitest';
import {
  calculateScores,
  calculateScoreOverride,
  type ScoreOverrideCalculationParams,
} from '../score-calculations';
import type { Call } from '@/types';

describe('score-calculations', () => {
  describe('calculateScores', () => {
    it('should calculate scores from scorecard when API scores not provided', () => {
      const call: Call = {
        id: '1',
        callId: '1',
        transactionId: 'tx-1',
        companyId: 1,
        projectId: 1,
        agentName: 'Agent 1',
        audio: null,
        audioName: 'test.mp3',
        audioSize: 1000,
        fileExtension: 'mp3',
        transcription: {
          transcriptionText: 'Test',
          diarization: [],
        },
        processState: 'done',
        processDate: '2024-01-01',
        baseCallDetails: [],
        scoreCard: {
          groups: [
            {
              groupId: 1,
              groupName: 'Group 1',
              questions: [
                { id: 1, text: 'Q1', score: 8, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
                { id: 2, text: 'Q2', score: 7, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
              ],
            },
          ],
        },
        sentimentAnalisys: {
          sentiment: [],
          summary: '',
        },
        anomaly: {
          flag: 'Green',
          justification: [],
        },
      } as Call;

      const result = calculateScores(call);

      expect(result.totalScore).toBe(15);
      expect(result.maxScore).toBe(20);
      expect(result.aiScore).toBe(75); // (15/20) * 100
      expect(result.finalScore).toBe(75);
      expect(result.isOverridden).toBe(false);
      expect(result.confidence).toBe(0.83);
    });

    it('should use API scores when provided', () => {
      const call: Call = {
        id: '1',
        callId: '1',
        transactionId: 'tx-1',
        companyId: 1,
        projectId: 1,
        agentName: 'Agent 1',
        audio: null,
        audioName: 'test.mp3',
        audioSize: 1000,
        fileExtension: 'mp3',
        transcription: {
          transcriptionText: 'Test',
          diarization: [],
        },
        processState: 'done',
        processDate: '2024-01-01',
        baseCallDetails: [],
        scoreCard: {
          groups: [],
        },
        sentimentAnalisys: {
          sentiment: [],
          summary: '',
        },
        anomaly: {
          flag: 'Green',
          justification: [],
        },
        scores: {
          aiScore: 85,
          finalScore: 90,
          confidence: 0.9,
        },
      } as Call;

      const result = calculateScores(call);

      expect(result.aiScore).toBe(85);
      expect(result.finalScore).toBe(90);
      expect(result.confidence).toBe(0.9);
      expect(result.isOverridden).toBe(true);
    });

    it('should handle null finalScore correctly', () => {
      const call: Call = {
        id: '1',
        callId: '1',
        transactionId: 'tx-1',
        companyId: 1,
        projectId: 1,
        agentName: 'Agent 1',
        audio: null,
        audioName: 'test.mp3',
        audioSize: 1000,
        fileExtension: 'mp3',
        transcription: {
          transcriptionText: 'Test',
          diarization: [],
        },
        processState: 'done',
        processDate: '2024-01-01',
        baseCallDetails: [],
        scoreCard: {
          groups: [
            {
              groupId: 1,
              groupName: 'Group 1',
              questions: [
                { id: 1, text: 'Q1', score: 8, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
              ],
            },
          ],
        },
        sentimentAnalisys: {
          sentiment: [],
          summary: '',
        },
        anomaly: {
          flag: 'Green',
          justification: [],
        },
        scores: {
          aiScore: 80,
          finalScore: null,
          confidence: 0.83,
        },
      } as Call;

      const result = calculateScores(call);

      expect(result.aiScore).toBe(80);
      expect(result.finalScore).toBe(80); // Should fallback to aiScore
      expect(result.isOverridden).toBe(false);
    });

    it('should handle empty scorecard groups', () => {
      const call: Call = {
        id: '1',
        callId: '1',
        transactionId: 'tx-1',
        companyId: 1,
        projectId: 1,
        agentName: 'Agent 1',
        audio: null,
        audioName: 'test.mp3',
        audioSize: 1000,
        fileExtension: 'mp3',
        transcription: {
          transcriptionText: 'Test',
          diarization: [],
        },
        processState: 'done',
        processDate: '2024-01-01',
        baseCallDetails: [],
        scoreCard: {
          groups: [],
        },
        sentimentAnalisys: {
          sentiment: [],
          summary: '',
        },
        anomaly: {
          flag: 'Green',
          justification: [],
        },
      } as Call;

      const result = calculateScores(call);

      expect(result.totalScore).toBe(0);
      expect(result.maxScore).toBe(0);
      expect(result.aiScore).toBe(0);
      expect(result.finalScore).toBe(0);
    });

    it('should handle missing scoreCard', () => {
      const call: Call = {
        id: '1',
        callId: '1',
        transactionId: 'tx-1',
        companyId: 1,
        projectId: 1,
        agentName: 'Agent 1',
        audio: null,
        audioName: 'test.mp3',
        audioSize: 1000,
        fileExtension: 'mp3',
        transcription: {
          transcriptionText: 'Test',
          diarization: [],
        },
        processState: 'done',
        processDate: '2024-01-01',
        baseCallDetails: [],
        scoreCard: null as unknown as { groups: [] },
        sentimentAnalisys: {
          sentiment: [],
          summary: '',
        },
        anomaly: {
          flag: 'Green',
          justification: [],
        },
      } as Call;

      const result = calculateScores(call);

      expect(result.totalScore).toBe(0);
      expect(result.maxScore).toBe(0);
      expect(result.aiScore).toBe(0);
    });

    it('should detect override when finalScore differs from aiScore', () => {
      const call: Call = {
        id: '1',
        callId: '1',
        transactionId: 'tx-1',
        companyId: 1,
        projectId: 1,
        agentName: 'Agent 1',
        audio: null,
        audioName: 'test.mp3',
        audioSize: 1000,
        fileExtension: 'mp3',
        transcription: {
          transcriptionText: 'Test',
          diarization: [],
        },
        processState: 'done',
        processDate: '2024-01-01',
        baseCallDetails: [],
        scoreCard: {
          groups: [],
        },
        sentimentAnalisys: {
          sentiment: [],
          summary: '',
        },
        anomaly: {
          flag: 'Green',
          justification: [],
        },
        scores: {
          aiScore: 80,
          finalScore: 85,
          confidence: 0.83,
        },
      } as Call;

      const result = calculateScores(call);

      expect(result.isOverridden).toBe(true);
    });
  });

  describe('calculateScoreOverride', () => {
    const baseParams: ScoreOverrideCalculationParams = {
      overrideType: 'increase',
      groupCurrentScore: 8,
      groupMaxScore: 10,
      newScore: 9,
      currentFinalScore: 80,
      currentAiScore: 80,
      allGroups: [
        {
          groupId: 1,
          groupName: 'Group 1',
          questions: [
            { id: 1, text: 'Q1', score: 8, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
          ],
        },
      ],
    };

    it('should calculate increase override correctly', () => {
      const params: ScoreOverrideCalculationParams = {
        ...baseParams,
        overrideType: 'increase',
        groupCurrentScore: 8,
        newScore: 9,
        currentFinalScore: 80,
      };

      const result = calculateScoreOverride(params);
      // Increase of 1 point (10% of group) = 10% of 100 = 10 points
      // 80 + 10 = 90
      expect(result).toBe(90);
    });

    it('should calculate decrease override correctly', () => {
      const params: ScoreOverrideCalculationParams = {
        ...baseParams,
        overrideType: 'decrease',
        groupCurrentScore: 8,
        newScore: 7,
        currentFinalScore: 80,
      };

      const result = calculateScoreOverride(params);
      // Decrease of 1 point (10% of group) = 10% of 100 = 10 points
      // 80 - 10 = 70
      expect(result).toBe(70);
    });

    it('should calculate set override correctly', () => {
      const params: ScoreOverrideCalculationParams = {
        ...baseParams,
        overrideType: 'set',
        groupCurrentScore: 8,
        newScore: 9,
        currentFinalScore: 80,
        currentAiScore: 80,
        allGroups: [
          {
            groupId: 1,
            groupName: 'Group 1',
            questions: [
              { id: 1, text: 'Q1', score: 8, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
            ],
          },
        ],
      };

      const result = calculateScoreOverride(params);
      // Group percentage: 9/10 = 90%
      // Current group percentage: 8/10 = 80%
      // Group weight: 10/10 = 1.0 (only one group)
      // Adjustment: (90% - 80%) * 1.0 = 10%
      // Final: 80 + 10 = 90
      expect(result).toBe(90);
    });

    it('should clamp scores to 0-100 range', () => {
      const params: ScoreOverrideCalculationParams = {
        ...baseParams,
        overrideType: 'increase',
        groupCurrentScore: 0,
        newScore: 20, // Large increase
        currentFinalScore: 95,
      };

      const result = calculateScoreOverride(params);
      expect(result).toBeLessThanOrEqual(100);
      expect(result).toBeGreaterThanOrEqual(0);
    });

    it('should handle zero groupMaxScore gracefully', () => {
      const params: ScoreOverrideCalculationParams = {
        ...baseParams,
        overrideType: 'increase',
        groupMaxScore: 0,
        groupCurrentScore: 0,
        newScore: 5,
        currentFinalScore: 80,
      };

      const result = calculateScoreOverride(params);
      // Should not crash, proportionalDiff should be 0
      expect(result).toBe(80);
    });

    it('should handle set override with multiple groups', () => {
      const params: ScoreOverrideCalculationParams = {
        ...baseParams,
        overrideType: 'set',
        groupCurrentScore: 8,
        newScore: 9,
        currentFinalScore: 80,
        currentAiScore: 80,
        allGroups: [
          {
            groupId: 1,
            groupName: 'Group 1',
            questions: [
              { id: 1, text: 'Q1', score: 8, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
            ],
          },
          {
            groupId: 2,
            groupName: 'Group 2',
            questions: [
              { id: 2, text: 'Q2', score: 7, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
            ],
          },
        ],
      };

      const result = calculateScoreOverride(params);
      // Group 1 weight: 10/20 = 0.5
      // Group percentage change: (90% - 80%) = 10%
      // Adjustment: 10% * 0.5 = 5%
      // Final: 80 + 5 = 85
      expect(result).toBe(85);
    });

    it('should round final score', () => {
      const params: ScoreOverrideCalculationParams = {
        ...baseParams,
        overrideType: 'set',
        groupCurrentScore: 8,
        newScore: 8.5, // Non-integer
        currentFinalScore: 80,
        currentAiScore: 80,
        allGroups: [
          {
            groupId: 1,
            groupName: 'Group 1',
            questions: [
              { id: 1, text: 'Q1', score: 8, maxPoint: 10, evidences: [], justification: '', tag: '', result: 'Pass' },
            ],
          },
        ],
      };

      const result = calculateScoreOverride(params);
      expect(Number.isInteger(result)).toBe(true);
    });
  });
});








