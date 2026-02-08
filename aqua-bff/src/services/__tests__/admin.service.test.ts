/**
 * Tests for Admin Service
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import { adminService, ConflictError } from '../admin.service';
import { jsonServerClient } from '../../clients/json-server.client';
import { clearCache } from '../reference.service';
import type { Company, Team, Project, Agent, CallSummary } from '../../types/api.types';

// Mock the clients and services
vi.mock('../../clients/json-server.client', () => ({
  jsonServerClient: {
    getCompanies: vi.fn(),
    createCompany: vi.fn(),
    deleteCompany: vi.fn(),
    getTeams: vi.fn(),
    createTeam: vi.fn(),
    deleteTeam: vi.fn(),
    getProjects: vi.fn(),
    createProject: vi.fn(),
    deleteProject: vi.fn(),
    getAgents: vi.fn(),
    createAgent: vi.fn(),
    deleteAgent: vi.fn(),
    getAgentById: vi.fn(),
    getCallSummary: vi.fn(),
  },
}));

vi.mock('../reference.service', () => ({
  clearCache: vi.fn(),
}));

const mockJsonServerClient = jsonServerClient as {
  getCompanies: MockedFunction<typeof jsonServerClient.getCompanies>;
  createCompany: MockedFunction<typeof jsonServerClient.createCompany>;
  deleteCompany: MockedFunction<typeof jsonServerClient.deleteCompany>;
  getTeams: MockedFunction<typeof jsonServerClient.getTeams>;
  createTeam: MockedFunction<typeof jsonServerClient.createTeam>;
  deleteTeam: MockedFunction<typeof jsonServerClient.deleteTeam>;
  getProjects: MockedFunction<typeof jsonServerClient.getProjects>;
  createProject: MockedFunction<typeof jsonServerClient.createProject>;
  deleteProject: MockedFunction<typeof jsonServerClient.deleteProject>;
  getAgents: MockedFunction<typeof jsonServerClient.getAgents>;
  createAgent: MockedFunction<typeof jsonServerClient.createAgent>;
  deleteAgent: MockedFunction<typeof jsonServerClient.deleteAgent>;
  getAgentById: MockedFunction<typeof jsonServerClient.getAgentById>;
  getCallSummary: MockedFunction<typeof jsonServerClient.getCallSummary>;
};
const mockClearCache = clearCache as MockedFunction<typeof clearCache>;

describe('Admin Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Companies', () => {
    it('should get companies', async () => {
      const mockCompanies: Company[] = [
        { id: '1', name: 'Company A' },
        { id: '2', name: 'Company B' },
      ];
      mockJsonServerClient.getCompanies.mockResolvedValue(mockCompanies);

      const result = await adminService.getCompanies();

      expect(result).toEqual(mockCompanies);
      expect(mockJsonServerClient.getCompanies).toHaveBeenCalledTimes(1);
    });

    it('should create company and clear cache', async () => {
      const newCompany: Company = { id: '3', name: 'Company C' };
      mockJsonServerClient.createCompany.mockResolvedValue(newCompany);

      const result = await adminService.createCompany({ name: 'Company C' });

      expect(result).toEqual(newCompany);
      expect(mockJsonServerClient.createCompany).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Company C' })
      );
      expect(mockClearCache).toHaveBeenCalledWith('companies');
    });

    it('should delete company and clear cache', async () => {
      mockJsonServerClient.deleteCompany.mockResolvedValue();

      await adminService.deleteCompany('1');

      expect(mockJsonServerClient.deleteCompany).toHaveBeenCalledWith('1');
      expect(mockClearCache).toHaveBeenCalledWith('companies');
    });
  });

  describe('Teams', () => {
    it('should get teams', async () => {
      const mockTeams: Team[] = [
        { id: '1', name: 'Team A' },
        { id: '2', name: 'Team B' },
      ];
      mockJsonServerClient.getTeams.mockResolvedValue(mockTeams);

      const result = await adminService.getTeams();

      expect(result).toEqual(mockTeams);
    });

    it('should create team and clear cache', async () => {
      const newTeam: Team = { id: '3', name: 'Team C' };
      mockJsonServerClient.createTeam.mockResolvedValue(newTeam);

      const result = await adminService.createTeam({ name: 'Team C' });

      expect(result).toEqual(newTeam);
      expect(mockClearCache).toHaveBeenCalledWith('teams');
    });

    it('should delete team and clear cache', async () => {
      mockJsonServerClient.deleteTeam.mockResolvedValue();

      await adminService.deleteTeam('1');

      expect(mockJsonServerClient.deleteTeam).toHaveBeenCalledWith('1');
      expect(mockClearCache).toHaveBeenCalledWith('teams');
    });
  });

  describe('Projects', () => {
    it('should get projects', async () => {
      const mockProjects: Project[] = [
        { id: '1', name: 'Project A' },
        { id: '2', name: 'Project B' },
      ];
      mockJsonServerClient.getProjects.mockResolvedValue(mockProjects);

      const result = await adminService.getProjects();

      expect(result).toEqual(mockProjects);
    });

    it('should create project and clear cache', async () => {
      const newProject: Project = { id: '3', name: 'Project C' };
      mockJsonServerClient.createProject.mockResolvedValue(newProject);

      const result = await adminService.createProject({ name: 'Project C' });

      expect(result).toEqual(newProject);
      expect(mockClearCache).toHaveBeenCalledWith('projects');
    });

    it('should delete project and clear cache', async () => {
      mockJsonServerClient.deleteProject.mockResolvedValue();

      await adminService.deleteProject('1');

      expect(mockJsonServerClient.deleteProject).toHaveBeenCalledWith('1');
      expect(mockClearCache).toHaveBeenCalledWith('projects');
    });
  });

  describe('Agents', () => {
    const mockAgent: Agent = {
      id: '1',
      firstname: 'John',
      lastname: 'Doe',
      email: 'redacted@example.com',
      phone: '000-000-0000',
      role: 'Agent',
      company: 'Company A',
      project: ['Project A'],
    };

    it('should get agents', async () => {
      mockJsonServerClient.getAgents.mockResolvedValue([mockAgent]);

      const result = await adminService.getAgents();

      expect(result).toEqual([mockAgent]);
    });

    it('should filter agents by companyId', async () => {
      const agents: Agent[] = [
        { ...mockAgent, id: '1', company: 'Company A' },
        { ...mockAgent, id: '2', company: 'Company B' },
      ];
      mockJsonServerClient.getAgents.mockResolvedValue(agents);

      const result = await adminService.getAgents({ companyId: 'Company A' });

      expect(result).toHaveLength(1);
      expect(result[0].company).toBe('Company A');
    });

    it('should create agent and clear cache', async () => {
      mockJsonServerClient.createAgent.mockResolvedValue(mockAgent);

      const result = await adminService.createAgent({
        firstname: 'John',
        lastname: 'Doe',
        email: 'redacted@example.com',
        phone: '000-000-0000',
        role: 'Agent',
        company: 'Company A',
        project: ['Project A'],
      });

      expect(result).toEqual(mockAgent);
      expect(mockJsonServerClient.createAgent).toHaveBeenCalledWith(
        expect.objectContaining({
          firstname: 'John',
          lastname: 'Doe',
          email: 'redacted@example.com',
        })
      );
      expect(mockClearCache).toHaveBeenCalledWith('agents');
    });

    it('should delete agent when no calls exist', async () => {
      const agent: Agent = { ...mockAgent, id: '1' };
      const summaries: CallSummary[] = [
        {
          id: '1',
          transactionId: 'txn-1',
          callId: 'call-1',
          companyId: 1,
          projectId: 1,
          audioName: 'call1.mp3',
          processDate: '2024-01-01T00:00:00Z',
          agentName: 'Jane Smith', // Different agent
          scoreCard: 85,
          Flagged: false,
          Issues: [],
        },
      ];

      mockJsonServerClient.getAgentById.mockResolvedValue(agent);
      mockJsonServerClient.getCallSummary.mockResolvedValue(summaries);
      mockJsonServerClient.deleteAgent.mockResolvedValue();

      await adminService.deleteAgent('1');

      expect(mockJsonServerClient.getAgentById).toHaveBeenCalledWith('1');
      expect(mockJsonServerClient.getCallSummary).toHaveBeenCalled();
      expect(mockJsonServerClient.deleteAgent).toHaveBeenCalledWith('1');
      expect(mockClearCache).toHaveBeenCalledWith('agents');
    });

    it('should throw ConflictError when agent has associated calls', async () => {
      const agent: Agent = { ...mockAgent, id: '1' };
      const summaries: CallSummary[] = [
        {
          id: '1',
          transactionId: 'txn-1',
          callId: 'call-1',
          companyId: 1,
          projectId: 1,
          audioName: 'call1.mp3',
          processDate: '2024-01-01T00:00:00Z',
          agentName: 'John Doe', // Same agent
          scoreCard: 85,
          Flagged: false,
          Issues: [],
        },
      ];

      mockJsonServerClient.getAgentById.mockResolvedValue(agent);
      mockJsonServerClient.getCallSummary.mockResolvedValue(summaries);

      await expect(adminService.deleteAgent('1')).rejects.toThrow(ConflictError);
      await expect(adminService.deleteAgent('1')).rejects.toThrow('calls are associated');
      expect(mockJsonServerClient.deleteAgent).not.toHaveBeenCalled();
    });

    it('should handle agent lookup failure gracefully', async () => {
      mockJsonServerClient.getAgentById.mockRejectedValue(new Error('Agent not found'));
      mockJsonServerClient.deleteAgent.mockResolvedValue();

      // Should still allow deletion if lookup fails
      await adminService.deleteAgent('1');

      expect(mockJsonServerClient.deleteAgent).toHaveBeenCalledWith('1');
      expect(mockClearCache).toHaveBeenCalledWith('agents');
    });
  });
});





