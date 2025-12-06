import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CallDetail } from '../CallDetail';
import { useCallDetail } from '../../hooks/useCallDetail';
import { useParams } from 'react-router-dom';
import { useCallStore } from '@/store/useCallStore';
import type { Call } from '@/types';

// Mock dependencies
vi.mock('../../hooks/useCallDetail');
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
  useProfileStore: vi.fn(() => ({
    selectedProfile: { id: 'qc', label: 'Quality Control' },
  })),
}));

describe('CallDetail - Request ID Display', () => {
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
  });

  it('should display request ID in footer when available', async () => {
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: 'test-request-id-123',
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    const requestIdElement = screen.getByTestId('call-detail-request-id');
    expect(requestIdElement).toBeInTheDocument();
    expect(requestIdElement).toHaveTextContent('Request ID:');
    expect(requestIdElement).toHaveTextContent('test-request-id-123');
  });

  it('should not display footer when request ID is missing', () => {
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: null,
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    const requestIdElement = screen.queryByTestId('call-detail-request-id');
    expect(requestIdElement).not.toBeInTheDocument();
  });

  it('should have accessible request ID display', () => {
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: 'test-request-id-456',
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    const requestIdElement = screen.getByTestId('call-detail-request-id');
    expect(requestIdElement).toBeInTheDocument();

    // Check that the code element contains the request ID
    const codeElement = requestIdElement.querySelector('code');
    expect(codeElement).toBeInTheDocument();
    expect(codeElement).toHaveTextContent('test-request-id-456');
  });

  it('should update request ID on refetch', async () => {
    const { rerender } = render(<CallDetail />);

    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: 'test-request-id-initial',
      refetch: vi.fn(),
    });

    rerender(<CallDetail />);

    expect(screen.getByTestId('call-detail-request-id')).toHaveTextContent(
      'test-request-id-initial'
    );

    // Simulate refetch with new request ID
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall as unknown as Call,
      loading: false,
      error: null,
      requestId: 'test-request-id-updated',
      refetch: vi.fn(),
    });

    rerender(<CallDetail />);

    expect(screen.getByTestId('call-detail-request-id')).toHaveTextContent(
      'test-request-id-updated'
    );
  });

  it('should not display footer when call is loading', () => {
    vi.mocked(useCallDetail).mockReturnValue({
      call: null,
      loading: true,
      error: null,
      requestId: null,
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    const requestIdElement = screen.queryByTestId('call-detail-request-id');
    expect(requestIdElement).not.toBeInTheDocument();
  });

  it('should not display footer when call has error', () => {
    vi.mocked(useCallDetail).mockReturnValue({
      call: null,
      loading: false,
      error: 'Failed to load call',
      requestId: null,
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    const requestIdElement = screen.queryByTestId('call-detail-request-id');
    expect(requestIdElement).not.toBeInTheDocument();
  });
});

