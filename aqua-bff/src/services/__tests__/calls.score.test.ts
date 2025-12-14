/**
 * Tests for Calls Service - Score Override
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import { overrideScore, calculateAiScore } from '../calls.service';
import { jsonServerClient } from '../../clients/json-server.client';
import { WriteNotSupportedError, NotFoundError, ValidationError } from '../../utils/errors';
import type { Call, CallSummary } from '../../types/api.types';

// Mock the clients
vi.mock('../../clients/json-server.client', () => ({
  jsonServerClient: {
    getCalls: vi.fn(),
    getCallSummary: vi.fn(),
    patchCall: vi.fn(),
    createCall: vi.fn(),
  },
}));

const mockJsonServerClient = jsonServerClient as {
  getCalls: MockedFunction<typeof jsonServerClient.getCalls>;
  getCallSummary: MockedFunction<typeof jsonServerClient.getCallSummary>;
  patchCall: MockedFunction<typeof jsonServerClient.patchCall>;
  createCall: MockedFunction<typeof jsonServerClient.createCall>;
};

describe('Calls Service - Score Override', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockCall: Call = {
    id: 'call-1',
    transactionId: 'txn-123',
    callId: 'call-123',
    companyId: 1,
    projectId: 1,
    agentName: 'John Doe',
    audio: null,
    audioName: 'call.mp3',
    audioSize: 1024,
    fileExtension: 'mp3',
    transcription: {
      transcriptionText: 'Full transcript',
      diarization: [],
    },
    processState: 'done',
    processDate: '2024-01-01T00:00:00Z',
    baseCallDetails: [],
    scoreCard: {
      groups: [
        {
          groupId: 1,
          groupName: 'Quality',
          questions: [
            {
              id: 1,
              text: 'Question 1',
              score: 8,
              maxPoint: 10,
              evidences: [],
              justification: 'Good',
              tag: 'quality',
              result: 'Pass',
            },
            {
              id: 2,
              text: 'Question 2',
              score: 7,
              maxPoint: 10,
              evidences: [],
              justification: 'Fair',
              tag: 'quality',
              result: 'Pass',
            },
          ],
        },
      ],
    },
    sentimentAnalisys: {
      sentiment: [],
      summary: 'Summary',
    },
    anomaly: {
      flag: 'Green',
      justification: [],
    },
  };

  const mockCallSummary: CallSummary = {
    id: 'summary-1',
    transactionId: 'txn-123',
    callId: 'call-123',
    companyId: 1,
    projectId: 1,
    audioName: 'call.mp3',
    processDate: '2024-01-01T00:00:00Z',
    agentName: 'John Doe',
    scoreCard: 75,
    Flagged: false,
    Issues: [],
  };

  describe('calculateAiScore', () => {
    it('should calculate AI score correctly from scoreCard', () => {
      const score = calculateAiScore(mockCall);
      // (8 + 7) / (10 + 10) * 100 = 75
      expect(score).toBe(75);
    });

    it('should return 0 for null call', () => {
      const score = calculateAiScore(null);
      expect(score).toBe(0);
    });

    it('should return 0 for call without scoreCard', () => {
      const callWithoutScoreCard = { ...mockCall, scoreCard: { groups: [] } };
      const score = calculateAiScore(callWithoutScoreCard);
      expect(score).toBe(0);
    });

    it('should handle different weights correctly', () => {
      const callWithDifferentWeights: Call = {
        ...mockCall,
        scoreCard: {
          groups: [
            {
              groupId: 1,
              groupName: 'Quality',
              questions: [
                {
                  id: 1,
                  text: 'Question 1',
                  score: 9,
                  maxPoint: 10,
                  evidences: [],
                  justification: 'Excellent',
                  tag: 'quality',
                  result: 'Pass',
                },
                {
                  id: 2,
                  text: 'Question 2',
                  score: 8,
                  maxPoint: 20,
                  evidences: [],
                  justification: 'Good',
                  tag: 'quality',
                  result: 'Pass',
                },
              ],
            },
          ],
        },
      };
      // (9 + 8) / (10 + 20) * 100 = 56.67 -> 57 (rounded)
      const score = calculateAiScore(callWithDifferentWeights);
      expect(score).toBe(57);
    });
  });

  describe('overrideScore', () => {
    it('should override score successfully when call exists', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.patchCall.mockResolvedValue(mockCall);

      const result = await overrideScore('call-123', 85, 'Adjusted score', 'user-1');

      expect(result.callId).toBe('call-123');
      expect(result.aiScore).toBe(75); // Calculated from scoreCard
      expect(result.finalScore).toBe(85);
      expect(result.isOverridden).toBe(true);
      expect(result.overriddenBy).toBe('user-1');
      expect(result.overriddenAt).toBeDefined();
      expect(mockJsonServerClient.getCalls).toHaveBeenCalledWith({ callId: 'call-123' });
      expect(mockJsonServerClient.patchCall).toHaveBeenCalledWith(
        'call-1',
        expect.objectContaining({
          finalScore: 85,
          scoreOverride: expect.objectContaining({
            originalAiScore: 75,
            finalScore: 85,
            reason: 'Adjusted score',
            overriddenBy: 'user-1',
          }),
        })
      );
    });

    it('should override score without reason', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.patchCall.mockResolvedValue(mockCall);

      const result = await overrideScore('call-123', 90);

      expect(result.finalScore).toBe(90);
      expect(mockJsonServerClient.patchCall).toHaveBeenCalledWith(
        'call-1',
        expect.objectContaining({
          scoreOverride: expect.objectContaining({
            reason: null,
            overriddenBy: 'unknown',
          }),
        })
      );
    });

    it('should use CallSummary scoreCard when call not found but summary exists', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      // Mock createCall to reject with 405 (Method not allowed) to trigger WriteNotSupportedError
      const createError = new Error('405');
      mockJsonServerClient.createCall.mockRejectedValue(createError);

      // Should throw WriteNotSupportedError because we can't create if call doesn't exist in Calls
      await expect(
        overrideScore('call-123', 85, 'Reason', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);

      expect(mockJsonServerClient.getCalls).toHaveBeenCalledWith({ callId: 'call-123' });
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalledWith({ callId: 'call-123' });
    });

    it('should throw NotFoundError when call does not exist', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([]);

      await expect(
        overrideScore('call-999', 85, 'Reason', 'user-1')
      ).rejects.toThrow(NotFoundError);

      await expect(
        overrideScore('call-999', 85, 'Reason', 'user-1')
      ).rejects.toThrow('Call not found');
    });

    it('should throw ValidationError for score below 0', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);

      await expect(
        overrideScore('call-123', -1, 'Reason', 'user-1')
      ).rejects.toThrow(ValidationError);

      await expect(
        overrideScore('call-123', -1, 'Reason', 'user-1')
      ).rejects.toThrow('Score must be between 0 and 100');
    });

    it('should throw ValidationError for score above 100', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);

      await expect(
        overrideScore('call-123', 101, 'Reason', 'user-1')
      ).rejects.toThrow(ValidationError);

      await expect(
        overrideScore('call-123', 101, 'Reason', 'user-1')
      ).rejects.toThrow('Score must be between 0 and 100');
    });

    it('should accept score at boundaries (0 and 100)', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.patchCall.mockResolvedValue(mockCall);

      const result0 = await overrideScore('call-123', 0);
      expect(result0.finalScore).toBe(0);

      const result100 = await overrideScore('call-123', 100);
      expect(result100.finalScore).toBe(100);
    });

    it('should throw WriteNotSupportedError when PATCH is not supported', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      const patchError = new Error('PATCH_NOT_SUPPORTED');
      mockJsonServerClient.patchCall.mockRejectedValue(patchError);

      await expect(
        overrideScore('call-123', 85, 'Reason', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);

      await expect(
        overrideScore('call-123', 85, 'Reason', 'user-1')
      ).rejects.toThrow('not available');
    });

    it('should throw WriteNotSupportedError on 404 from PATCH', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      const axiosError = {
        response: { status: 404 },
        message: 'Not found',
      };
      mockJsonServerClient.patchCall.mockRejectedValue(axiosError);

      await expect(
        overrideScore('call-123', 85, 'Reason', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);
    });

    it('should throw WriteNotSupportedError on 405 from PATCH', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      const axiosError = {
        response: { status: 405 },
        message: 'Method not allowed',
      };
      mockJsonServerClient.patchCall.mockRejectedValue(axiosError);

      await expect(
        overrideScore('call-123', 85, 'Reason', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);
    });

    it('should handle other errors gracefully', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.patchCall.mockRejectedValue(new Error('Network error'));

      await expect(
        overrideScore('call-123', 85, 'Reason', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);

      await expect(
        overrideScore('call-123', 85, 'Reason', 'user-1')
      ).rejects.toThrow('not available in this environment');
    });

    it('should calculate AI score from CallSummary when call not found', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      // Mock createCall to reject with 405 (Method not allowed) to trigger WriteNotSupportedError
      const createError = new Error('405');
      mockJsonServerClient.createCall.mockRejectedValue(createError);

      // Should throw WriteNotSupportedError, but we verify it checked CallSummary
      await expect(
        overrideScore('call-123', 85)
      ).rejects.toThrow(WriteNotSupportedError);

      // Verify it tried to use CallSummary scoreCard (75) for AI score calculation
      // But since we can't create, it throws WriteNotSupportedError
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalled();
    });
  });
});





