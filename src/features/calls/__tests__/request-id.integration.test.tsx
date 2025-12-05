import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { CallDetail } from '../components/CallDetail';
import { getCallById } from '@/api/calls';
import { useParams } from 'react-router-dom';
import { useCallStore } from '@/store/useCallStore';
import { useProfileStore } from '@/store/profileStore';
import { useCallDetail } from '../hooks/useCallDetail';
import type { Call } from '@/types';

// Mock dependencies
vi.mock('@/api/calls', () => ({
  getCallById: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useParams: vi.fn(),
  useSearchParams: vi.fn(() => [new URLSearchParams()]),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock('@/store/useCallStore', () => ({
  useCallStore: vi.fn(),
}));

vi.mock('@/store/profileStore', () => ({
  useProfileStore: vi.fn(),
}));

vi.mock('../hooks/useCallDetail');

describe('Request ID Integration', () => {
  const mockCall = {
    id: 'call-123',
    callId: 'call-123',
    agentName: 'Test Agent',
    processDate: '2024-01-01T00:00:00Z',
    baseCallDetails: [],
    scoreCard: { groups: [] },
    sentimentAnalisys: { summary: '', sentiment: [] },
    anomaly: { flag: 'Green' as const, justification: [] },
    processState: 'done',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useParams).mockReturnValue({ id: 'call-123' });
    vi.mocked(useCallStore).mockReturnValue({
      invalidateCache: vi.fn(),
    } as ReturnType<typeof useCallStore>);
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: { id: 'qc', label: 'Quality Control' },
    } as ReturnType<typeof useProfileStore>);
  });

  it('should extract request ID when fetching call details', async () => {
    const mockCallWithRequestId = {
      ...mockCall,
      _requestId: 'test-request-id-details',
    };

    vi.mocked(getCallById).mockResolvedValue(mockCallWithRequestId as unknown as Call & { _requestId?: string });
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: 'test-request-id-details',
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    await waitFor(() => {
      expect(screen.queryByTestId('call-detail-loading')).not.toBeInTheDocument();
    });

    // Verify request ID is displayed in UI
    const requestIdElement = screen.getByTestId('call-detail-request-id');
    expect(requestIdElement).toBeInTheDocument();
    expect(requestIdElement).toHaveTextContent('test-request-id-details');
  });

  it('should display request ID in Call Details UI', async () => {
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: 'test-request-id-ui',
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    await waitFor(() => {
      expect(screen.queryByTestId('call-detail-loading')).not.toBeInTheDocument();
    });

    const requestIdElement = screen.getByTestId('call-detail-request-id');
    expect(requestIdElement).toBeInTheDocument();
    expect(requestIdElement).toHaveTextContent('Request ID:');
    expect(requestIdElement).toHaveTextContent('test-request-id-ui');
  });

  it('should handle missing request ID gracefully', async () => {
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: null,
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    await waitFor(() => {
      expect(screen.queryByTestId('call-detail-loading')).not.toBeInTheDocument();
    });

    // Request ID footer should not be visible when requestId is null
    const requestIdElement = screen.queryByTestId('call-detail-request-id');
    expect(requestIdElement).not.toBeInTheDocument();

    // But call details should still be visible
    expect(screen.getByTestId('call-detail')).toBeInTheDocument();
  });

  it('should pass request ID from hook to component', async () => {
    const testRequestId = 'integration-test-request-id-123';

    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: testRequestId,
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    await waitFor(() => {
      expect(screen.queryByTestId('call-detail-loading')).not.toBeInTheDocument();
    });

    const requestIdElement = screen.getByTestId('call-detail-request-id');
    expect(requestIdElement).toHaveTextContent(testRequestId);
  });
});
