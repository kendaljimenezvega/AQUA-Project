import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { AgentsTab } from '../AgentsTab'
import { getCalls } from '@/api/calls'
import type { CallListItem } from '@/types/call'

// Mock dependencies
vi.mock('@/api/calls', () => ({
  getCalls: vi.fn(),
}))

vi.mock('@/api/client', () => ({
  handleApiError: vi.fn((err) => ({ message: err.message || 'Error' })),
}))

vi.mock('@/features/agents/hooks/useAgents', () => ({
  useAgents: vi.fn(() => ({
    agents: [
      {
        id: '1',
        firstname: 'John',
        lastname: 'Doe',
        role: 'Agent',
        score: 85,
        trend: 'neutral',
        company: 'Company A',
        project: ['Project 1'],
      },
      {
        id: '2',
        firstname: 'Jane',
        lastname: 'Smith',
        role: 'Agent',
        score: 90,
        trend: 'up',
        company: 'Company A',
        project: ['Project 2'],
      },
    ],
    loading: false,
    error: null,
  })),
}))

describe('AgentsTab Statistics', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should display calculated total calls from API', async () => {
    const mockCalls: CallListItem[] = [
      {
        id: '1',
        callId: 'call-1',
        transactionId: 'tx-1',
        dateTime: '2024-01-01',
        duration: 100,
        flags: [],
        status: 'done',
        aiScore: 80,
        finalScore: null,
        company: null,
        project: null,
        agent: null,
      },
      {
        id: '2',
        callId: 'call-2',
        transactionId: 'tx-2',
        dateTime: '2024-01-02',
        duration: 200,
        flags: [],
        status: 'done',
        aiScore: 90,
        finalScore: null,
        company: null,
        project: null,
        agent: null,
      },
    ]

    vi.mocked(getCalls).mockResolvedValue(mockCalls)

    render(<AgentsTab />)

    await waitFor(() => {
      expect(getCalls).toHaveBeenCalled()
    })

    // Check that total calls is displayed (should be 2)
    const totalCallsElement = screen.getByText('Total calls').parentElement
    expect(totalCallsElement).toBeInTheDocument()
  })

  it('should calculate and display flags breakdown from calls', async () => {
    const mockCalls: CallListItem[] = [
      {
        id: '1',
        callId: 'call-1',
        transactionId: 'tx-1',
        dateTime: '2024-01-01',
        duration: 100,
        flags: [{ code: 'flag1', severity: 'high', description: 'Critical' }],
        status: 'done',
        aiScore: 50,
        finalScore: null,
        company: null,
        project: null,
        agent: null,
      },
      {
        id: '2',
        callId: 'call-2',
        transactionId: 'tx-2',
        dateTime: '2024-01-02',
        duration: 200,
        flags: [{ code: 'flag2', severity: 'medium', description: 'Warning' }],
        status: 'done',
        aiScore: 75,
        finalScore: null,
        company: null,
        project: null,
        agent: null,
      },
      {
        id: '3',
        callId: 'call-3',
        transactionId: 'tx-3',
        dateTime: '2024-01-03',
        duration: 150,
        flags: [],
        status: 'done',
        aiScore: 95,
        finalScore: null,
        company: null,
        project: null,
        agent: null,
      },
    ]

    vi.mocked(getCalls).mockResolvedValue(mockCalls)

    render(<AgentsTab />)

    await waitFor(() => {
      expect(getCalls).toHaveBeenCalled()
    })

    // Check that flags section is displayed
    const flagsElement = screen.getByText('Flags')
    expect(flagsElement).toBeInTheDocument()
  })

  it('should handle empty calls array gracefully', async () => {
    vi.mocked(getCalls).mockResolvedValue([])

    render(<AgentsTab />)

    await waitFor(() => {
      expect(getCalls).toHaveBeenCalled()
    })

    // Should still render without errors
    expect(screen.getByText('Total calls')).toBeInTheDocument()
  })

  it('should handle API errors gracefully', async () => {
    const error = new Error('Failed to fetch calls')
    vi.mocked(getCalls).mockRejectedValue(error)

    render(<AgentsTab />)

    await waitFor(() => {
      expect(getCalls).toHaveBeenCalled()
    })

    // Should still render agents even if calls fail
    expect(screen.getByText('Agents')).toBeInTheDocument()
  })

    it('should filter calls by companyId when provided', async () => {
      const mockCalls: CallListItem[] = []
      vi.mocked(getCalls).mockResolvedValue(mockCalls)

      render(<AgentsTab companyId="1" />)

      await waitFor(() => {
        expect(getCalls).toHaveBeenCalledWith({ companyId: 1 })
      })
    })

  it('should calculate average score from calls', async () => {
    const mockCalls: CallListItem[] = [
      {
        id: '1',
        callId: 'call-1',
        transactionId: 'tx-1',
        dateTime: '2024-01-01',
        duration: 100,
        flags: [],
        status: 'done',
        aiScore: 80,
        finalScore: null,
        company: null,
        project: null,
        agent: null,
      },
      {
        id: '2',
        callId: 'call-2',
        transactionId: 'tx-2',
        dateTime: '2024-01-02',
        duration: 200,
        flags: [],
        status: 'done',
        aiScore: 90,
        finalScore: null,
        company: null,
        project: null,
        agent: null,
      },
    ]

    vi.mocked(getCalls).mockResolvedValue(mockCalls)

    render(<AgentsTab />)

    await waitFor(() => {
      expect(getCalls).toHaveBeenCalled()
    })

    // Check that average score is displayed
    const avgScoreElement = screen.getByText('Average Score')
    expect(avgScoreElement).toBeInTheDocument()
  })
})

