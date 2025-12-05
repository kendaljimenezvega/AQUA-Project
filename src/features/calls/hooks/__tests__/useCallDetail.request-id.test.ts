import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useCallDetail } from '../useCallDetail';
import { getCallById } from '@/api/calls';
import { useCallStore } from '@/store/useCallStore';
import { useProfileStore } from '@/store/profileStore';
import type { Call } from '@/types';

// Mock dependencies
vi.mock('@/api/calls', () => ({
  getCallById: vi.fn(),
}));

vi.mock('@/store/useCallStore', () => ({
  useCallStore: vi.fn(),
}));

vi.mock('@/store/profileStore', () => ({
  useProfileStore: vi.fn(),
}));

describe('useCallDetail - Request ID', () => {
  const mockSetSelectedCall = vi.fn();
  const mockSelectedProfile = { id: 'qc', label: 'Quality Control' };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCallStore).mockReturnValue({
      setSelectedCall: mockSetSelectedCall,
    } as ReturnType<typeof useCallStore>);
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: mockSelectedProfile,
    } as ReturnType<typeof useProfileStore>);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should extract request ID from API response', async () => {
    const mockCall = {
      id: 'call-123',
      callId: 'call-123',
      agentName: 'Test Agent',
      processDate: '2024-01-01',
      baseCallDetails: [],
      scoreCard: { groups: [] },
      sentimentAnalisys: { summary: '', sentiment: [] },
      anomaly: { flag: 'Green' as const, justification: [] },
    };

    const mockCallWithRequestId = {
      ...mockCall,
      _requestId: 'test-request-id-123',
    };

    vi.mocked(getCallById).mockResolvedValue(mockCallWithRequestId as unknown as Call & { _requestId?: string });

    const { result } = renderHook(() => useCallDetail('call-123'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.requestId).toBe('test-request-id-123');
    // Call should be set (requestId is separate)
    expect(result.current.call).toBeDefined();
    expect(result.current.call?.id).toBe('call-123');
  });

  it('should store request ID in state', async () => {
    const mockCall = {
      id: 'call-456',
      callId: 'call-456',
      agentName: 'Test Agent',
      processDate: '2024-01-01',
      baseCallDetails: [],
      scoreCard: { groups: [] },
      sentimentAnalisys: { summary: '', sentiment: [] },
      anomaly: { flag: 'Green' as const, justification: [] },
      _requestId: 'test-request-id-456',
    };

    vi.mocked(getCallById).mockResolvedValue(mockCall as unknown as Call & { _requestId?: string });

    const { result } = renderHook(() => useCallDetail('call-456'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.requestId).toBe('test-request-id-456');
  });

  it('should return request ID from hook', async () => {
    const mockCall = {
      id: 'call-789',
      callId: 'call-789',
      agentName: 'Test Agent',
      processDate: '2024-01-01',
      baseCallDetails: [],
      scoreCard: { groups: [] },
      sentimentAnalisys: { summary: '', sentiment: [] },
      anomaly: { flag: 'Green' as const, justification: [] },
      _requestId: 'test-request-id-789',
    };

    vi.mocked(getCallById).mockResolvedValue(mockCall as unknown as Call & { _requestId?: string });

    const { result } = renderHook(() => useCallDetail('call-789'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current).toHaveProperty('requestId');
    expect(result.current.requestId).toBe('test-request-id-789');
  });

  it('should handle missing request ID (null)', async () => {
    const mockCall = {
      id: 'call-no-id',
      callId: 'call-no-id',
      agentName: 'Test Agent',
      processDate: '2024-01-01',
      baseCallDetails: [],
      scoreCard: { groups: [] },
      sentimentAnalisys: { summary: '', sentiment: [] },
      anomaly: { flag: 'Green' as const, justification: [] },
      // No _requestId property
    };

    vi.mocked(getCallById).mockResolvedValue(mockCall as unknown as Call & { _requestId?: string });

    const { result } = renderHook(() => useCallDetail('call-no-id'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.requestId).toBeNull();
    expect(result.current.call).toEqual(mockCall);
  });

  it('should preserve request ID on refetch', async () => {
    const mockCall = {
      id: 'call-refetch',
      callId: 'call-refetch',
      agentName: 'Test Agent',
      processDate: '2024-01-01',
      baseCallDetails: [],
      scoreCard: { groups: [] },
      sentimentAnalisys: { summary: '', sentiment: [] },
      anomaly: { flag: 'Green' as const, justification: [] },
      _requestId: 'test-request-id-refetch',
    };

    vi.mocked(getCallById).mockResolvedValue(mockCall as unknown as Call & { _requestId?: string });

    const { result } = renderHook(() => useCallDetail('call-refetch'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const firstRequestId = result.current.requestId;
    expect(firstRequestId).toBe('test-request-id-refetch');

    // Refetch
    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Request ID should still be present after refetch
    expect(result.current.requestId).toBe('test-request-id-refetch');
  });
});

