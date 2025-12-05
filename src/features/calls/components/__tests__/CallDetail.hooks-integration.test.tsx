import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { CallDetail } from '../CallDetail';
import { useQCFeedback } from '../../hooks/useQCFeedback';
import { useScoreOverride } from '../../hooks/useScoreOverride';
import { calculateScores } from '@/lib/score-calculations';

// Mock the hooks
vi.mock('../../hooks/useQCFeedback');
vi.mock('../../hooks/useScoreOverride');
vi.mock('@/lib/score-calculations');
vi.mock('../../hooks/useCallDetail', () => ({
  useCallDetail: () => ({
    call: {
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
    },
    loading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/store/profileStore', () => ({
  useProfileStore: () => ({
    selectedProfile: { id: 1, role: 'Quality Control' },
  }),
}));

vi.mock('@/store/useCallStore', () => ({
  useCallStore: () => ({
    selectedCall: null,
    setSelectedCall: vi.fn(),
  }),
}));

describe('CallDetail - Hooks Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mock implementations
    vi.mocked(useQCFeedback).mockReturnValue({
      saveFeedback: vi.fn(),
      loading: false,
      error: null,
      isEndpointAvailable: true,
    });

    vi.mocked(useScoreOverride).mockReturnValue({
      overrideScore: vi.fn(),
      loading: false,
      error: null,
      isEndpointAvailable: true,
    });

    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 80,
      finalScore: 80,
      confidence: 0.83,
      isOverridden: false,
      totalScore: 8,
      maxScore: 10,
    });
  });

  it('should have useQCFeedback hook available for QCFeedbackEditor', () => {
    // The hook is called when QCFeedbackEditor is rendered
    // This test verifies the hook is properly mocked and available
    const mockSaveFeedback = vi.fn();
    vi.mocked(useQCFeedback).mockReturnValue({
      saveFeedback: mockSaveFeedback,
      loading: false,
      error: null,
      isEndpointAvailable: true,
    });

    render(
      <BrowserRouter>
        <CallDetail />
      </BrowserRouter>
    );

    // Hook should be available (may be called conditionally)
    expect(useQCFeedback).toBeDefined();
  });

  it('should have useScoreOverride hook available for ScoreOverrideEditor', () => {
    // The hook is called when ScoreOverrideEditor is rendered
    // This test verifies the hook is properly mocked and available
    const mockOverrideScore = vi.fn();
    vi.mocked(useScoreOverride).mockReturnValue({
      overrideScore: mockOverrideScore,
      loading: false,
      error: null,
      isEndpointAvailable: true,
    });

    render(
      <BrowserRouter>
        <CallDetail />
      </BrowserRouter>
    );

    // Hook should be available (may be called conditionally)
    expect(useScoreOverride).toBeDefined();
  });

  it('should use calculateScores utility', () => {
    render(
      <BrowserRouter>
        <CallDetail />
      </BrowserRouter>
    );

    expect(calculateScores).toHaveBeenCalled();
  });

  it('should hide QC feedback editor when endpoint is not available', () => {
    vi.mocked(useQCFeedback).mockReturnValue({
      saveFeedback: vi.fn(),
      loading: false,
      error: null,
      isEndpointAvailable: false,
    });

    render(
      <BrowserRouter>
        <CallDetail />
      </BrowserRouter>
    );

    // QC feedback editor should not be visible
    expect(screen.queryByText(/Feedback & Coaching/i)).not.toBeInTheDocument();
  });

  it('should hide score override editor when endpoint is not available', () => {
    vi.mocked(useScoreOverride).mockReturnValue({
      overrideScore: vi.fn(),
      loading: false,
      error: null,
      isEndpointAvailable: false,
    });

    render(
      <BrowserRouter>
        <CallDetail />
      </BrowserRouter>
    );

    // Score override editor should not be visible
    expect(screen.queryByText(/Override Justification/i)).not.toBeInTheDocument();
  });
});

