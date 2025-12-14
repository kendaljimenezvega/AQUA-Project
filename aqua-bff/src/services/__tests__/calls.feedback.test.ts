/**
 * Tests for Calls Service - QC Feedback
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import { saveQCFeedback } from '../calls.service';
import { jsonServerClient } from '../../clients/json-server.client';
import { WriteNotSupportedError, NotFoundError } from '../../utils/errors';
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

describe('Calls Service - QC Feedback', () => {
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
      groups: [],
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
    scoreCard: 85,
    Flagged: false,
    Issues: [],
  };

  describe('saveQCFeedback', () => {
    it('should save QC feedback successfully when call exists', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.patchCall.mockResolvedValue(mockCall);

      const result = await saveQCFeedback('call-123', 'Great feedback', 'user-1');

      expect(result.callId).toBe('call-123');
      expect(result.summary).toBe('Great feedback');
      expect(result.savedBy).toBe('user-1');
      expect(result.savedAt).toBeDefined();
      expect(mockJsonServerClient.getCalls).toHaveBeenCalledWith({ callId: 'call-123' });
      expect(mockJsonServerClient.patchCall).toHaveBeenCalledWith(
        'call-1',
        expect.objectContaining({
          qcFeedback: expect.objectContaining({
            summary: 'Great feedback',
            lastUpdatedBy: 'user-1',
          }),
        })
      );
    });

    it('should save feedback without userId', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.patchCall.mockResolvedValue(mockCall);

      const result = await saveQCFeedback('call-123', 'Feedback text');

      expect(result.savedBy).toBe('unknown');
      expect(mockJsonServerClient.patchCall).toHaveBeenCalledWith(
        'call-1',
        expect.objectContaining({
          qcFeedback: expect.objectContaining({
            lastUpdatedBy: 'unknown',
          }),
        })
      );
    });

    it('should verify call exists from CallSummary if not in Calls', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockJsonServerClient.patchCall.mockResolvedValue(mockCall);
      // Mock createCall to reject with 405 (Method not allowed) to trigger WriteNotSupportedError
      const createError = new Error('405');
      mockJsonServerClient.createCall.mockRejectedValue(createError);

      // This should fail because we can't create if call doesn't exist in Calls
      await expect(
        saveQCFeedback('call-123', 'Feedback text', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);

      expect(mockJsonServerClient.getCalls).toHaveBeenCalledWith({ callId: 'call-123' });
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalledWith({ callId: 'call-123' });
    });

    it('should throw NotFoundError when call does not exist', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([]);

      await expect(
        saveQCFeedback('call-999', 'Feedback text', 'user-1')
      ).rejects.toThrow(NotFoundError);

      await expect(
        saveQCFeedback('call-999', 'Feedback text', 'user-1')
      ).rejects.toThrow('Call not found');
    });

    it('should throw WriteNotSupportedError when PATCH is not supported', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      const patchError = new Error('PATCH_NOT_SUPPORTED');
      mockJsonServerClient.patchCall.mockRejectedValue(patchError);

      await expect(
        saveQCFeedback('call-123', 'Feedback text', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);

      await expect(
        saveQCFeedback('call-123', 'Feedback text', 'user-1')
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
        saveQCFeedback('call-123', 'Feedback text', 'user-1')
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
        saveQCFeedback('call-123', 'Feedback text', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);
    });

    it('should handle other errors gracefully', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.patchCall.mockRejectedValue(new Error('Network error'));

      await expect(
        saveQCFeedback('call-123', 'Feedback text', 'user-1')
      ).rejects.toThrow(WriteNotSupportedError);

      await expect(
        saveQCFeedback('call-123', 'Feedback text', 'user-1')
      ).rejects.toThrow('not available in this environment');
    });
  });
});





