import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useQCFeedback } from '../useQCFeedback';
import { saveQCFeedback } from '@/api/calls';
import { handleApiError } from '@/api/client';

vi.mock('@/api/calls');
vi.mock('@/api/client');

describe('useQCFeedback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should save feedback successfully', async () => {
    const mockResult = {
      callId: 'call-1',
      summary: 'Test feedback',
      savedBy: 'QC User',
      savedAt: '2024-01-01T00:00:00Z',
    };

    vi.mocked(saveQCFeedback).mockResolvedValue(mockResult);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Error',
    });

    const { result } = renderHook(() => useQCFeedback());

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.isEndpointAvailable).toBe(true);

    const feedbackResult = await result.current.saveFeedback('call-1', 'Test feedback');

    expect(feedbackResult).toEqual(mockResult);
    expect(saveQCFeedback).toHaveBeenCalledWith('call-1', 'Test feedback');

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.isEndpointAvailable).toBe(true);
  });

  it('should handle WRITE_NOT_SUPPORTED error', async () => {
    const mockError = new Error('Not supported');
    vi.mocked(saveQCFeedback).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Write not supported',
      code: 'WRITE_NOT_SUPPORTED',
    });

    const { result } = renderHook(() => useQCFeedback());

    await expect(
      result.current.saveFeedback('call-1', 'Test feedback')
    ).rejects.toBeDefined();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.isEndpointAvailable).toBe(false);
    });
  });

  it('should handle generic errors', async () => {
    const mockError = new Error('Network error');
    vi.mocked(saveQCFeedback).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: 'Network error occurred',
    });

    const { result } = renderHook(() => useQCFeedback());

    await expect(
      result.current.saveFeedback('call-1', 'Test feedback')
    ).rejects.toBeDefined();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Network error occurred');
      expect(result.current.isEndpointAvailable).toBe(true);
    });
  });

  it('should set loading state during save', async () => {
    let resolvePromise: (value: unknown) => void;
    const promise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    vi.mocked(saveQCFeedback).mockReturnValue(promise as Promise<{
      callId: string;
      summary: string;
      savedBy: string;
      savedAt: string;
    }>);

    const { result } = renderHook(() => useQCFeedback());

    const savePromise = result.current.saveFeedback('call-1', 'Test feedback');

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });

    resolvePromise!({
      callId: 'call-1',
      summary: 'Test feedback',
      savedBy: 'QC User',
      savedAt: '2024-01-01T00:00:00Z',
    });

    await savePromise;

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it('should clear error on new save attempt', async () => {
    // First, create an error
    const mockError = new Error('First error');
    vi.mocked(saveQCFeedback).mockRejectedValueOnce(mockError);
    vi.mocked(handleApiError).mockReturnValueOnce({
      message: 'First error',
    });

    const { result } = renderHook(() => useQCFeedback());

    await expect(
      result.current.saveFeedback('call-1', 'Test feedback')
    ).rejects.toBeDefined();

    await waitFor(() => {
      expect(result.current.error).toBe('First error');
    });

    // Then, succeed on second attempt
    const mockResult = {
      callId: 'call-1',
      summary: 'Test feedback',
      savedBy: 'QC User',
      savedAt: '2024-01-01T00:00:00Z',
    };
    vi.mocked(saveQCFeedback).mockResolvedValueOnce(mockResult);
    vi.mocked(handleApiError).mockReturnValueOnce({
      message: 'Error',
    });

    await result.current.saveFeedback('call-1', 'Test feedback');

    await waitFor(() => {
      expect(result.current.error).toBeNull();
    });
  });
});








