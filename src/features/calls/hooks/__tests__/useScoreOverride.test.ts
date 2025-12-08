import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useScoreOverride } from '../useScoreOverride';
import { calculateScoreOverride, calculateScores } from '@/lib/score-calculations';
import type { Call } from '@/types';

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

  it('should override score successfully (frontend-only)', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(90);

    const { result } = renderHook(() => useScoreOverride());

    const overrideResult = await result.current.overrideScore({
      call: mockCall,
      overrideType: 'increase',
      selectedGroupId: '1',
      newScore: 9,
      reason: 'Test reason',
    });

    expect(overrideResult.callId).toBe('1');
    expect(overrideResult.aiScore).toBe(80);
    expect(overrideResult.finalScore).toBe(90);
    expect(overrideResult.isOverridden).toBe(true);
    expect(overrideResult.overriddenBy).toBe('current-user');
    expect(overrideResult.overriddenAt).toBeDefined();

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

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.isEndpointAvailable).toBe(true);
  });

  it('should handle calculation errors', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockImplementation(() => {
      throw new Error('Calculation error');
    });

    const { result } = renderHook(() => useScoreOverride());

    await expect(
      result.current.overrideScore({
        call: mockCall,
        overrideType: 'increase',
        selectedGroupId: '1',
        newScore: 9,
      })
    ).rejects.toThrow('Calculation error');

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Calculation error');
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

    const { result } = renderHook(() => useScoreOverride());

    await expect(
      result.current.overrideScore({
        call: mockCall,
        overrideType: 'increase',
        selectedGroupId: '999', // Non-existent group
        newScore: 9,
      })
    ).rejects.toThrow('Selected group not found');

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Selected group not found');
    });
  });

  it('should handle errors gracefully', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockImplementation(() => {
      throw new Error('Calculation failed');
    });

    const { result } = renderHook(() => useScoreOverride());

    await expect(
      result.current.overrideScore({
        call: mockCall,
        overrideType: 'decrease',
        selectedGroupId: '1',
        newScore: 7,
      })
    ).rejects.toThrow('Calculation failed');

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Calculation failed');
      expect(result.current.isEndpointAvailable).toBe(true);
    });
  });

  it('should handle all override types', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(85);

    const { result } = renderHook(() => useScoreOverride());

    // Test 'set' type
    const overrideResult = await result.current.overrideScore({
      call: mockCall,
      overrideType: 'set',
      selectedGroupId: '1',
      newScore: 9,
    });

    expect(overrideResult.finalScore).toBe(85);
    expect(calculateScoreOverride).toHaveBeenCalledWith(
      expect.objectContaining({
        overrideType: 'set',
      })
    );
  });

  it('should work with reason parameter (frontend-only)', async () => {
    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });

    vi.mocked(calculateScoreOverride).mockReturnValue(90);

    const { result } = renderHook(() => useScoreOverride());

    const overrideResult = await result.current.overrideScore({
      call: mockCall,
      overrideType: 'increase',
      selectedGroupId: '1',
      newScore: 9,
      reason: '  Test reason with spaces  ',
    });

    // Reason is accepted but not used in frontend-only implementation
    expect(overrideResult.finalScore).toBe(90);
    expect(overrideResult.callId).toBe('1');
  });
});

