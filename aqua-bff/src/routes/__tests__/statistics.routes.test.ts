/**
 * Tests for Statistics Routes
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import request from 'supertest';
import { createApp } from '../../app';
import { statisticsService } from '../../services/statistics.service';
import type { StatisticsResponse } from '../../types/statistics.types';

// Mock the statistics service
vi.mock('../../services/statistics.service', () => ({
  statisticsService: {
    getStatistics: vi.fn(),
  },
}));

const mockStatisticsService = statisticsService as {
  getStatistics: MockedFunction<typeof statisticsService.getStatistics>;
};

describe('Statistics Routes', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/v1/statistics', () => {
    const mockStatisticsResponse: StatisticsResponse = {
      data: {
        totalCalls: 10,
        scores: {
          average: 85.5,
          source: 'ai',
          min: 70,
          max: 100,
        },
        flaggedCalls: {
          total: 3,
          percentage: 30.0,
          byLevel: {
            high: { count: 1, percentage: 10.0 },
            medium: { count: 2, percentage: 20.0 },
            low: { count: 7, percentage: 70.0 },
          },
        },
        topIssues: [
          { issue: 'Issue 1', count: 5, percentage: 50.0 },
          { issue: 'Issue 2', count: 3, percentage: 30.0 },
        ],
        scoreDistribution: {
          excellent: { range: '90-100', count: 3, percentage: 30.0 },
          good: { range: '75-89', count: 5, percentage: 50.0 },
          needsImprovement: { range: '50-74', count: 2, percentage: 20.0 },
          poor: { range: '0-49', count: 0, percentage: 0 },
        },
        trendByDate: [
          { date: '2024-01-01', avgScore: 85.0, callCount: 5, flaggedCount: 1 },
          { date: '2024-01-02', avgScore: 86.0, callCount: 5, flaggedCount: 2 },
        ],
        byAgent: [
          {
            agentId: '1',
            agentName: 'John Doe',
            callCount: 5,
            avgScore: 88.0,
            flaggedCount: 1,
          },
        ],
        byCompany: [
          {
            companyId: '1',
            companyName: 'Company A',
            callCount: 10,
            avgScore: 85.5,
          },
        ],
      },
      meta: {
        filtersApplied: {},
        dataPoints: 10,
        generatedAt: '2024-01-01T00:00:00Z',
      },
    };

    it('should return statistics successfully without filters', async () => {
      mockStatisticsService.getStatistics.mockResolvedValue(mockStatisticsResponse);

      const response = await request(app)
        .get('/api/v1/statistics')
        .expect(200);

      expect(response.body).toEqual(mockStatisticsResponse);
      expect(mockStatisticsService.getStatistics).toHaveBeenCalledWith({});
      expect(mockStatisticsService.getStatistics).toHaveBeenCalledTimes(1);
    });

    it('should return statistics with date filters', async () => {
      mockStatisticsService.getStatistics.mockResolvedValue(mockStatisticsResponse);

      const response = await request(app)
        .get('/api/v1/statistics')
        .query({
          dateFrom: '2024-01-01T00:00:00Z',
          dateTo: '2024-01-31T23:59:59Z',
        })
        .expect(200);

      expect(response.body).toEqual(mockStatisticsResponse);
      expect(mockStatisticsService.getStatistics).toHaveBeenCalledWith({
        dateFrom: '2024-01-01T00:00:00Z',
        dateTo: '2024-01-31T23:59:59Z',
      });
    });

    it('should return statistics with company filter', async () => {
      mockStatisticsService.getStatistics.mockResolvedValue(mockStatisticsResponse);

      const response = await request(app)
        .get('/api/v1/statistics')
        .query({ companyId: '1' })
        .expect(200);

      expect(response.body).toEqual(mockStatisticsResponse);
      expect(mockStatisticsService.getStatistics).toHaveBeenCalledWith({
        companyId: '1',
      });
    });

    it('should return statistics with project filter', async () => {
      mockStatisticsService.getStatistics.mockResolvedValue(mockStatisticsResponse);

      const response = await request(app)
        .get('/api/v1/statistics')
        .query({ projectId: '2' })
        .expect(200);

      expect(response.body).toEqual(mockStatisticsResponse);
      expect(mockStatisticsService.getStatistics).toHaveBeenCalledWith({
        projectId: '2',
      });
    });

    it('should return statistics with agent filter', async () => {
      mockStatisticsService.getStatistics.mockResolvedValue(mockStatisticsResponse);

      const response = await request(app)
        .get('/api/v1/statistics')
        .query({ agentId: '1' })
        .expect(200);

      expect(response.body).toEqual(mockStatisticsResponse);
      expect(mockStatisticsService.getStatistics).toHaveBeenCalledWith({
        agentId: '1',
      });
    });

    it('should return statistics with all filters', async () => {
      mockStatisticsService.getStatistics.mockResolvedValue(mockStatisticsResponse);

      const response = await request(app)
        .get('/api/v1/statistics')
        .query({
          dateFrom: '2024-01-01T00:00:00Z',
          dateTo: '2024-01-31T23:59:59Z',
          companyId: '1',
          projectId: '2',
          agentId: '3',
        })
        .expect(200);

      expect(response.body).toEqual(mockStatisticsResponse);
      expect(mockStatisticsService.getStatistics).toHaveBeenCalledWith({
        dateFrom: '2024-01-01T00:00:00Z',
        dateTo: '2024-01-31T23:59:59Z',
        companyId: '1',
        projectId: '2',
        agentId: '3',
      });
    });

    it('should return 400 for invalid date format', async () => {
      const response = await request(app)
        .get('/api/v1/statistics')
        .query({ dateFrom: 'invalid-date' })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.message).toBe('Invalid request data');
      expect(mockStatisticsService.getStatistics).not.toHaveBeenCalled();
    });

    it('should handle service errors', async () => {
      mockStatisticsService.getStatistics.mockRejectedValue(new Error('Service error'));

      const response = await request(app)
        .get('/api/v1/statistics')
        .expect(500);

      expect(response.body.error.code).toBe('INTERNAL_ERROR');
      expect(response.body.error.message).toBe('An unexpected error occurred');
      expect(response.body.error.requestId).toBeDefined();
    });

    it('should return empty statistics when no data matches', async () => {
      const emptyResponse: StatisticsResponse = {
        data: {
          totalCalls: 0,
          scores: { average: 0, source: 'ai', min: 0, max: 0 },
          flaggedCalls: {
            total: 0,
            percentage: 0,
            byLevel: {
              high: { count: 0, percentage: 0 },
              medium: { count: 0, percentage: 0 },
              low: { count: 0, percentage: 0 },
            },
          },
          topIssues: [],
          scoreDistribution: {
            excellent: { range: '90-100', count: 0, percentage: 0 },
            good: { range: '75-89', count: 0, percentage: 0 },
            needsImprovement: { range: '50-74', count: 0, percentage: 0 },
            poor: { range: '0-49', count: 0, percentage: 0 },
          },
          trendByDate: [],
          byAgent: [],
          byCompany: [],
        },
        meta: {
          filtersApplied: { companyId: '999' },
          dataPoints: 0,
          generatedAt: '2024-01-01T00:00:00Z',
        },
      };

      mockStatisticsService.getStatistics.mockResolvedValue(emptyResponse);

      const response = await request(app)
        .get('/api/v1/statistics')
        .query({ companyId: '999' })
        .expect(200);

      expect(response.body.data.totalCalls).toBe(0);
      expect(response.body.data.byAgent).toEqual([]);
      expect(response.body.data.byCompany).toEqual([]);
    });
  });
});





