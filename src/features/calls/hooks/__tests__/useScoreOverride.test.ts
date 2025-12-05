import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useScoreOverride } from '../useScoreOverride';
import { overrideScore } from '@/api/calls';
import { handleApiError } from '@/api/client';
import { calculateScoreOverride, calculateScores } from '@/lib/score-calculations';
import type { Call } from '@/types';

vi.mock('@/api/calls');
vi.mock('@/api/client');
vi.mock('@/lib/score-calculations');

describe('useScoreOverride', () => {
  const mockCall: Call = {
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
  } as Call;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should override score successfully', async () => {
    const mockResult = {
      callId: '1',
      aiScore: 80,
      finalScore: 90,
      isOverridden: true,
      overriddenAt: '2024-01-01T00:00:00Z',
      overriddenBy: 'QC User',
    };

    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(90);
    vi.mocked(overrideScore).mockResolvedValue(mockResult);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Error',
    });

    const { result } = renderHook(() => useScoreOverride());

    const overrideResult = await result.current.overrideScore({
      call: mockCall,
      overrideType: 'increase',
      selectedGroupId: '1',
      newScore: 9,
      reason: 'Test reason',
    });

    expect(overrideResult).toEqual(mockResult);
    expect(calculateScores).toHaveBeenCalledWith(mockCall);
    expect(calculateScoreOverride).toHaveBeenCalledWith({
      overrideType: 'increase',
      groupCurrentScore: 8,
      groupMaxScore: 10,
      newScore: 9,
      currentFinalScore: 80,
      currentAiScore: 80,
      allGroups: mockCall.scoreCard.groups,
    });
    expect(overrideScore).toHaveBeenCalledWith('1', 90, 'Test reason');

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.isEndpointAvailable).toBe(true);
  });

  it('should handle WRITE_NOT_SUPPORTED error', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(90);

    const mockError = new Error('Not supported');
    vi.mocked(overrideScore).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Write not supported',
      code: 'WRITE_NOT_SUPPORTED',
    });

    const { result } = renderHook(() => useScoreOverride());

    await expect(
      result.current.overrideScore({
        call: mockCall,
        overrideType: 'increase',
        selectedGroupId: '1',
        newScore: 9,
      })
    ).rejects.toBeDefined();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.isEndpointAvailable).toBe(false);
    });
  });

  it('should handle group not found error', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(handleApiError).mockReturnValue({
      message: 'Selected group not found',
    });

    const { result } = renderHook(() => useScoreOverride());

    await expect(
      result.current.overrideScore({
        call: mockCall,
        overrideType: 'increase',
        selectedGroupId: '999', // Non-existent group
        newScore: 9,
      })
    ).rejects.toBeDefined();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Selected group not found');
    });
  });

  it('should handle generic errors', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(90);

    const mockError = new Error('Network error');
    vi.mocked(overrideScore).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Network error occurred',
    });

    const { result } = renderHook(() => useScoreOverride());

    await expect(
      result.current.overrideScore({
        call: mockCall,
        overrideType: 'decrease',
        selectedGroupId: '1',
        newScore: 7,
      })
    ).rejects.toBeDefined();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Network error occurred');
      expect(result.current.isEndpointAvailable).toBe(true);
    });
  });

  it('should handle all override types', async () => {
    const mockResult = {
      callId: '1',
      aiScore: 80,
      finalScore: 85,
      isOverridden: true,
      overriddenAt: '2024-01-01T00:00:00Z',
      overriddenBy: 'QC User',
    };

    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(85);
    vi.mocked(overrideScore).mockResolvedValue(mockResult);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Error',
    });

    const { result } = renderHook(() => useScoreOverride());

    // Test 'set' type
    await result.current.overrideScore({
      call: mockCall,
      overrideType: 'set',
      selectedGroupId: '1',
      newScore: 9,
    });

    expect(calculateScoreOverride).toHaveBeenCalledWith(
      expect.objectContaining({
        overrideType: 'set',
      })
    );
  });

  it('should trim reason before sending', async () => {
    const mockResult = {
      callId: '1',
      aiScore: 80,
      finalScore: 90,
      isOverridden: true,
      overriddenAt: '2024-01-01T00:00:00Z',
      overriddenBy: 'QC User',
    };

    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(90);
    vi.mocked(overrideScore).mockResolvedValue(mockResult);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Error',
    });

    const { result } = renderHook(() => useScoreOverride());

    await result.current.overrideScore({
      call: mockCall,
      overrideType: 'increase',
      selectedGroupId: '1',
      newScore: 9,
      reason: '  Test reason with spaces  ',
    });

    expect(overrideScore).toHaveBeenCalledWith('1', 90, 'Test reason with spaces');
  });
});

