/**
 * Tests for Reference Routes
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import request from 'supertest';
import { createApp } from '../../app';
import * as referenceService from '../../services/reference.service';
import type { Company, Team, Project, Agent, Role } from '../../types/api.types';

// Mock the reference service
vi.mock('../../services/reference.service', () => ({
  getCompanies: vi.fn(),
  getTeams: vi.fn(),
  getProjects: vi.fn(),
  getAgents: vi.fn(),
  getRoles: vi.fn(),
}));

const mockReferenceService = referenceService as {
  getCompanies: MockedFunction<typeof referenceService.getCompanies>;
  getTeams: MockedFunction<typeof referenceService.getTeams>;
  getProjects: MockedFunction<typeof referenceService.getProjects>;
  getAgents: MockedFunction<typeof referenceService.getAgents>;
  getRoles: MockedFunction<typeof referenceService.getRoles>;
};

describe('Reference Routes', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/v1/companies', () => {
    it('should return companies successfully', async () => {
      const mockResponse = {
        data: [{ id: '1', name: 'Company A' }] as Company[],
        meta: { count: 1, cached: false },
      };

      mockReferenceService.getCompanies.mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/v1/companies')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
      expect(mockReferenceService.getCompanies).toHaveBeenCalledTimes(1);
    });

    it('should handle service errors', async () => {
      mockReferenceService.getCompanies.mockRejectedValue(new Error('Service error'));

      const response = await request(app)
        .get('/api/v1/companies')
        .expect(500);

      expect(response.body.error.code).toBe('INTERNAL_ERROR');
      expect(response.body.error.message).toBe('An unexpected error occurred');
      expect(response.body.error.requestId).toBeDefined();
    });
  });

  describe('GET /api/v1/teams', () => {
    it('should return teams successfully', async () => {
      const mockResponse = {
        data: [{ id: '1', name: 'Team A' }] as Team[],
        meta: { count: 1, cached: false },
      };

      mockReferenceService.getTeams.mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/v1/teams')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });
  });

  describe('GET /api/v1/projects', () => {
    it('should return projects successfully', async () => {
      const mockResponse = {
        data: [{ id: '1', name: 'Project A' }] as Project[],
        meta: { count: 1, cached: false },
      };

      mockReferenceService.getProjects.mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/v1/projects')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });
  });

  describe('GET /api/v1/agents', () => {
    it('should return agents successfully', async () => {
      const mockResponse = {
        data: [
          {
            id: '1',
            firstname: 'John',
            lastname: 'Doe',
            email: 'redacted@example.com',
            phone: '000-000-0000',
            role: 'Agent',
            company: 'Company A',
            project: ['Project A'],
          },
        ] as Agent[],
        meta: { count: 1, cached: false },
      };

      mockReferenceService.getAgents.mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/v1/agents')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });
  });

  describe('GET /api/v1/roles', () => {
    it('should return roles successfully', async () => {
      const mockResponse = {
        data: [{ id: '1', name: 'Admin', permissions: ['read', 'write'] }] as Role[],
        meta: { count: 1, cached: false },
      };

      mockReferenceService.getRoles.mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/v1/roles')
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });
  });
});





