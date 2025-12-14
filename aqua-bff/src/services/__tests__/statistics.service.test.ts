/**
 * Tests for Statistics Service
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import { statisticsService } from '../statistics.service';
import { jsonServerClient } from '../../clients/json-server.client';
import * as referenceService from '../reference.service';
import type { CallSummary, Agent, Company } from '../../types/api.types';

// Mock the clients and services
vi.mock('../../clients/json-server.client', () => ({
  jsonServerClient: {
    getCallSummary: vi.fn(),
    getAgentById: vi.fn(),
    getAgents: vi.fn(),
    getCalls: vi.fn(),
  },
}));

vi.mock('../reference.service', () => ({
  getCompanies: vi.fn(),
}));

const mockJsonServerClient = jsonServerClient as {
  getCallSummary: MockedFunction<typeof jsonServerClient.getCallSummary>;
  getAgentById: MockedFunction<typeof jsonServerClient.getAgentById>;
  getAgents: MockedFunction<typeof jsonServerClient.getAgents>;
  getCalls: MockedFunction<typeof jsonServerClient.getCalls>;
};
const mockReferenceService = referenceService as {
  getCompanies: MockedFunction<typeof referenceService.getCompanies>;
};

describe('Statistics Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Set default mock implementations
    mockJsonServerClient.getCalls.mockResolvedValue([]);
  });

  const mockCallSummaries: CallSummary[] = [
    {
      id: '1',
      transactionId: 'txn-1',
      callId: 'call-1',
      companyId: 1,
      projectId: 1,
      audioName: 'call1.mp3',
      processDate: '2024-01-01T10:00:00Z',
      agentName: 'John Doe',
      scoreCard: 90,
      Flagged: false,
      Issues: [],
    },
    {
      id: '2',
      transactionId: 'txn-2',
      callId: 'call-2',
      companyId: 1,
      projectId: 1,
      audioName: 'call2.mp3',
      processDate: '2024-01-01T11:00:00Z',
      agentName: 'John Doe',
      scoreCard: 75,
      Flagged: true,
      Issues: ['Issue 1', 'Issue 2'],
    },
    {
      id: '3',
      transactionId: 'txn-3',
      callId: 'call-3',
      companyId: 1,
      projectId: 2,
      audioName: 'call3.mp3',
      processDate: '2024-01-02T10:00:00Z',
      agentName: 'Jane Smith',
      scoreCard: 50,
      Flagged: true,
      Issues: ['Critical issue: abrupt ending'],
    },
    {
      id: '4',
      transactionId: 'txn-4',
      callId: 'call-4',
      companyId: 2,
      projectId: 1,
      audioName: 'call4.mp3',
      processDate: '2024-01-02T11:00:00Z',
      agentName: 'John Doe',
      scoreCard: 95,
      Flagged: false,
      Issues: [],
    },
  ];

  const mockAgents: Agent[] = [
    {
      id: '1',
      firstname: 'John',
      lastname: 'Doe',
      email: 'john.doe@example.com',
      phone: '123-456-7890',
      role: 'Agent',
      company: 'Company A',
      project: ['Project A'],
    },
    {
      id: '2',
      firstname: 'Jane',
      lastname: 'Smith',
      email: 'jane.smith@example.com',
      phone: '123-456-7891',
      role: 'Agent',
      company: 'Company A',
      project: ['Project B'],
    },
  ];

  const mockCompanies: Company[] = [
    { id: '1', name: 'Company A' },
    { id: '2', name: 'Company B' },
  ];

  describe('getStatistics', () => {
    it('should calculate statistics correctly with no filters', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({});

      expect(result.data.totalCalls).toBe(4);
      expect(result.data.scores.average).toBe(77.5); // (90 + 75 + 50 + 95) / 4
      expect(result.data.scores.min).toBe(50);
      expect(result.data.scores.max).toBe(95);
      expect(result.data.flaggedCalls.total).toBe(2);
      expect(result.data.flaggedCalls.percentage).toBe(50.0);
      expect(result.data.topIssues.length).toBeGreaterThan(0);
      expect(result.data.trendByDate.length).toBe(2);
      expect(result.data.byAgent.length).toBe(2);
      expect(result.data.byCompany.length).toBe(2);
      expect(result.meta.dataPoints).toBe(4);
    });

    it('should filter by dateFrom and dateTo', async () => {
      const filteredSummaries = mockCallSummaries.filter(
        s => s.processDate >= '2024-01-02T00:00:00Z' && s.processDate <= '2024-01-02T23:59:59Z'
      );
      mockJsonServerClient.getCallSummary.mockResolvedValue(filteredSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({
        dateFrom: '2024-01-02T00:00:00Z',
        dateTo: '2024-01-02T23:59:59Z',
      });

      expect(result.data.totalCalls).toBe(2);
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalledWith({
        date_from: '2024-01-02T00:00:00Z',
        date_to: '2024-01-02T23:59:59Z',
      });
    });

    it('should filter by companyId', async () => {
      const filteredSummaries = mockCallSummaries.filter(s => s.companyId === 1);
      mockJsonServerClient.getCallSummary.mockResolvedValue(filteredSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({
        companyId: '1',
      });

      expect(result.data.totalCalls).toBe(3);
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalledWith({
        companyId: 1,
      });
    });

    it('should filter by projectId', async () => {
      const filteredSummaries = mockCallSummaries.filter(s => s.projectId === 1);
      mockJsonServerClient.getCallSummary.mockResolvedValue(filteredSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({
        projectId: '1',
      });

      expect(result.data.totalCalls).toBe(3);
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalledWith({
        projectId: 1,
      });
    });

    it('should filter by agentId', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgentById.mockResolvedValue(mockAgents[0]);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({
        agentId: '1',
      });

      // Should filter to only John Doe's calls (3 calls)
      expect(result.data.totalCalls).toBe(3);
      expect(mockJsonServerClient.getAgentById).toHaveBeenCalledWith('1');
    });

    it('should handle agentId lookup failure gracefully', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgentById.mockRejectedValue(new Error('Agent not found'));
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({
        agentId: '999',
      });

      // Should return all calls since agent filter failed
      expect(result.data.totalCalls).toBe(4);
    });

    it('should calculate flagged calls by level correctly', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({});

      // High: score < 75 or critical issue (call-3 has both)
      expect(result.data.flaggedCalls.byLevel.high.count).toBe(1);
      // Medium: flagged and score >= 75 and < 100 (call-2)
      expect(result.data.flaggedCalls.byLevel.medium.count).toBe(1);
      // Low: not flagged or score === 100 (call-1, call-4)
      expect(result.data.flaggedCalls.byLevel.low.count).toBe(2);
    });

    it('should calculate top issues correctly', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({});

      expect(result.data.topIssues.length).toBeGreaterThan(0);
      expect(result.data.topIssues[0].count).toBeGreaterThan(0);
      expect(result.data.topIssues[0].percentage).toBeGreaterThan(0);
    });

    it('should calculate score distribution correctly', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({});

      // Excellent (90-100): call-1 (90), call-4 (95) = 2
      expect(result.data.scoreDistribution.excellent.count).toBe(2);
      // Good (75-89): call-2 (75) = 1
      expect(result.data.scoreDistribution.good.count).toBe(1);
      // Needs Improvement (50-74): call-3 (50) = 1
      expect(result.data.scoreDistribution.needsImprovement.count).toBe(1);
      // Poor (0-49): 0
      expect(result.data.scoreDistribution.poor.count).toBe(0);
    });

    it('should calculate trend by date correctly', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({});

      expect(result.data.trendByDate.length).toBe(2);
      expect(result.data.trendByDate[0].date).toBe('2024-01-01');
      expect(result.data.trendByDate[0].callCount).toBe(2);
      expect(result.data.trendByDate[1].date).toBe('2024-01-02');
      expect(result.data.trendByDate[1].callCount).toBe(2);
    });

    it('should calculate by agent correctly', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({});

      expect(result.data.byAgent.length).toBe(2);
      const johnDoe = result.data.byAgent.find(a => a.agentName === 'John Doe');
      expect(johnDoe).toBeDefined();
      expect(johnDoe?.callCount).toBe(3);
      expect(johnDoe?.agentId).toBe('1');
    });

    it('should calculate by company correctly', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({});

      expect(result.data.byCompany.length).toBe(2);
      const companyA = result.data.byCompany.find(c => c.companyId === '1');
      expect(companyA).toBeDefined();
      expect(companyA?.companyName).toBe('Company A');
      expect(companyA?.callCount).toBe(3);
    });

    it('should return empty statistics when no data matches', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue([]);

      const result = await statisticsService.getStatistics({
        companyId: '999',
      });

      expect(result.data.totalCalls).toBe(0);
      expect(result.data.scores.average).toBe(0);
      expect(result.data.flaggedCalls.total).toBe(0);
      expect(result.data.topIssues).toEqual([]);
      expect(result.data.trendByDate).toEqual([]);
      expect(result.data.byAgent).toEqual([]);
      expect(result.data.byCompany).toEqual([]);
      expect(result.meta.dataPoints).toBe(0);
      expect(result.meta.filtersApplied.companyId).toBe('999');
    });

    it('should handle all filters combined', async () => {
      mockJsonServerClient.getCallSummary.mockResolvedValue(mockCallSummaries);
      mockJsonServerClient.getAgentById.mockResolvedValue(mockAgents[0]);
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);
      mockReferenceService.getCompanies.mockResolvedValue({
        data: mockCompanies,
        meta: { count: 2, cached: false },
      });

      const result = await statisticsService.getStatistics({
        dateFrom: '2024-01-01T00:00:00Z',
        dateTo: '2024-01-31T23:59:59Z',
        companyId: '1',
        projectId: '1',
        agentId: '1',
      });

      expect(result).toBeDefined();
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalledWith({
        date_from: '2024-01-01T00:00:00Z',
        date_to: '2024-01-31T23:59:59Z',
        companyId: 1,
        projectId: 1,
      });
      expect(mockJsonServerClient.getAgentById).toHaveBeenCalledWith('1');
    });
  });
});





