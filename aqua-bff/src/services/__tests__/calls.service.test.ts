/**
 * Tests for Calls Service
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import * as callsService from '../calls.service';
import { jsonServerClient } from '../../clients/json-server.client';
import { mockApiClient } from '../../clients/mock-api.client';
import type { Call, CallSummary } from '../../types/api.types';
import type { AudioResponse } from '../../types/api.types';

// Mock the clients
vi.mock('../../clients/json-server.client', () => ({
  jsonServerClient: {
    getCalls: vi.fn(),
    getCallSummary: vi.fn(),
    getCompanies: vi.fn(),
    getProjects: vi.fn(),
    getAgents: vi.fn(),
  },
}));

vi.mock('../../clients/mock-api.client', () => ({
  mockApiClient: {
    getAudioByTransactionId: vi.fn(),
  },
}));

const mockJsonServerClient = jsonServerClient as {
  getCalls: MockedFunction<typeof jsonServerClient.getCalls>;
  getCallSummary: MockedFunction<typeof jsonServerClient.getCallSummary>;
  getCompanies: MockedFunction<typeof jsonServerClient.getCompanies>;
  getProjects: MockedFunction<typeof jsonServerClient.getProjects>;
  getAgents: MockedFunction<typeof jsonServerClient.getAgents>;
};
const mockMockApiClient = mockApiClient as {
  getAudioByTransactionId: MockedFunction<typeof mockApiClient.getAudioByTransactionId>;
};

describe('Calls Service', () => {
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
      diarization: [
        { turnIndex: 0, speaker: 'Agent', text: 'Hello', sentiment: 'Positive' },
        { turnIndex: 1, speaker: 'Customer', text: 'Hi', sentiment: 'Neutral' },
      ],
    },
    processState: 'done',
    processDate: '2024-01-01T00:00:00Z',
    baseCallDetails: [
      { name: 'Duration', value: '300' },
    ],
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
          ],
        },
      ],
    },
    sentimentAnalisys: {
      sentiment: [
        {
          speaker: 'Customer',
          averageScore: 7.5,
          trend: 'stable',
          evidences: [
            { turnIndex: 1, quote: 'Hi', score: 7.5, justification: 'Neutral' },
          ],
        },
      ],
      summary: 'Overall positive sentiment',
    },
    anomaly: {
      flag: 'Green',
      justification: ['No issues'],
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
    Issues: ['Issue 1'],
  };

  const mockAudio: AudioResponse = {
    transactionId: 'txn-123',
    audio: 'https://example.com/audio.mp3',
  };

  const mockCompany = { id: '1', name: 'Company A' };
  const mockProject = { id: '1', name: 'Project A' };
  const mockAgent = {
    id: '1',
    firstname: 'John',
    lastname: 'Doe',
    email: 'redacted@example.com',
    phone: '000-000-0000',
    role: 'Agent',
    company: 'Company A',
    project: ['Project A'],
  };

  describe('getCallDetails', () => {
    it('should aggregate data from all sources successfully', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.id).toBe('call-1');
      expect(result.transactionId).toBe('txn-123');
      expect(result.callId).toBe('call-123');
      expect(result.status).toBe('done');
      expect(result.company).toEqual({ id: '1', name: 'Company A' });
      expect(result.project).toEqual({ id: '1', name: 'Project A' });
      expect(result.agent).toEqual({ id: '1', name: 'John Doe', email: 'redacted@example.com' });
      expect(result.audioUrl).toBe('https://example.com/audio.mp3');
      expect(result.scores.aiScore).toBeGreaterThan(0);
      expect(result.flags.length).toBeGreaterThan(0);
      expect(result.transcripts.raw).toBe('Full transcript');
      expect(result.transcripts.diarized.length).toBe(2);
      expect(result.sentiment.overall).toBeGreaterThan(0);
    });

    it('should handle missing call data gracefully', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(null);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.id).toBe('summary-1');
      expect(result.transactionId).toBe('txn-123');
      expect(result.summary).toBe('Issue 1');
      expect(result.audioUrl).toBe('');
    });

    it('should handle missing call summary gracefully', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.id).toBe('call-1');
      expect(result.summary).toBe('Overall positive sentiment');
    });

    it('should handle missing audio gracefully', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(null);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.audioUrl).toBe('');
    });

    it('should handle API errors gracefully', async () => {
      mockJsonServerClient.getCalls.mockRejectedValue(new Error('API error'));
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.id).toBe('summary-1');
      expect(result.transactionId).toBe('txn-123');
    });

    it('should throw error when both call and summary are missing', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([]);

      await expect(callsService.getCallDetails('call-123')).rejects.toThrow('not found');
    });

    it('should map processState to status correctly', async () => {
      const queuedCall = { ...mockCall, processState: 'queued' };
      mockJsonServerClient.getCalls.mockResolvedValue([queuedCall]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');
      expect(result.status).toBe('queued');
    });

    it('should extract scores correctly', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.scores.aiScore).toBe(80); // 8/10 * 100
      expect(result.scores.finalScore).toBe(85);
      expect(result.scores.isOverridden).toBe(true);
      expect(result.scores.sections.length).toBe(1);
    });

    it('should extract flags from anomalies and issues', async () => {
      const flaggedCall = {
        ...mockCall,
        anomaly: { flag: 'Red' as const, justification: ['Critical issue'] },
      };
      const flaggedSummary = { ...mockCallSummary, Flagged: true, Issues: ['Issue 1', 'Issue 2'] };

      mockJsonServerClient.getCalls.mockResolvedValue([flaggedCall]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([flaggedSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.flags.length).toBeGreaterThan(2);
      expect(result.flags.some((f) => f.code === 'ANOMALY')).toBe(true);
      expect(result.flags.some((f) => f.code === 'ISSUE_1')).toBe(true);
    });

    it('should extract QC feedback when present in call', async () => {
      const callWithFeedback: Call = {
        ...mockCall,
        qcFeedback: {
          summary: 'Great job handling the customer concern',
          lastUpdatedBy: 'user-123',
          lastUpdatedAt: '2024-01-02T10:00:00Z',
        },
      };

      mockJsonServerClient.getCalls.mockResolvedValue([callWithFeedback]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.qcFeedback).toEqual({
        summary: 'Great job handling the customer concern',
        lastUpdatedBy: 'user-123',
        lastUpdatedAt: '2024-01-02T10:00:00Z',
      });
    });

    it('should return null QC feedback when not present in call', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([mockCall]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.qcFeedback).toEqual({
        summary: null,
        lastUpdatedBy: null,
        lastUpdatedAt: null,
      });
    });

    it('should return null QC feedback when only CallSummary is available', async () => {
      mockJsonServerClient.getCalls.mockResolvedValue([]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(null);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.qcFeedback).toEqual({
        summary: null,
        lastUpdatedBy: null,
        lastUpdatedAt: null,
      });
    });

    it('should handle partial QC feedback data gracefully', async () => {
      const callWithPartialFeedback: Call = {
        ...mockCall,
        qcFeedback: {
          summary: 'Partial feedback',
          lastUpdatedBy: '',
          lastUpdatedAt: '',
        },
      };

      mockJsonServerClient.getCalls.mockResolvedValue([callWithPartialFeedback]);
      mockJsonServerClient.getCallSummary.mockResolvedValue([mockCallSummary]);
      mockMockApiClient.getAudioByTransactionId.mockResolvedValue(mockAudio);
      mockJsonServerClient.getCompanies.mockResolvedValue([mockCompany]);
      mockJsonServerClient.getProjects.mockResolvedValue([mockProject]);
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await callsService.getCallDetails('call-123');

      expect(result.qcFeedback.summary).toBe('Partial feedback');
      expect(result.qcFeedback.lastUpdatedBy).toBe('');
      expect(result.qcFeedback.lastUpdatedAt).toBe('');
    });
  });
});





