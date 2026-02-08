/**
 * Tests for Admin Routes
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import request from 'supertest';
import { createApp } from '../../app';
import { adminService } from '../../services/admin.service';
import type { Company, Team, Project, Agent } from '../../types/api.types';

// Mock the admin service
vi.mock('../../services/admin.service', () => ({
  adminService: {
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
  },
}));

const mockAdminService = adminService as {
  getCompanies: MockedFunction<typeof adminService.getCompanies>;
  createCompany: MockedFunction<typeof adminService.createCompany>;
  deleteCompany: MockedFunction<typeof adminService.deleteCompany>;
  getTeams: MockedFunction<typeof adminService.getTeams>;
  createTeam: MockedFunction<typeof adminService.createTeam>;
  deleteTeam: MockedFunction<typeof adminService.deleteTeam>;
  getProjects: MockedFunction<typeof adminService.getProjects>;
  createProject: MockedFunction<typeof adminService.createProject>;
  deleteProject: MockedFunction<typeof adminService.deleteProject>;
  getAgents: MockedFunction<typeof adminService.getAgents>;
  createAgent: MockedFunction<typeof adminService.createAgent>;
  deleteAgent: MockedFunction<typeof adminService.deleteAgent>;
};

describe('Admin Routes', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Helper to set admin role headers
  const adminHeaders = {
    'x-role-name': 'Entity Administrator',
    'x-user-id': '1',
    'x-role-id': '1',
  };

  // Helper to set non-admin role headers
  const viewerHeaders = {
    'x-role-name': 'Viewer',
    'x-user-id': '2',
    'x-role-id': '2',
  };

  describe('GET /api/v1/admin/companies', () => {
    it('should return companies successfully with admin role', async () => {
      const mockCompanies: Company[] = [
        { id: '1', name: 'Company A' },
        { id: '2', name: 'Company B' },
      ];
      mockAdminService.getCompanies.mockResolvedValue(mockCompanies);

      const response = await request(app)
        .get('/api/v1/admin/companies')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.data).toEqual(mockCompanies);
      expect(response.body.meta.count).toBe(2);
      expect(mockAdminService.getCompanies).toHaveBeenCalledTimes(1);
    });

    it('should return 403 without admin role', async () => {
      const response = await request(app)
        .get('/api/v1/admin/companies')
        .set(viewerHeaders)
        .expect(403);

      expect(response.body.error.code).toBe('FORBIDDEN');
      expect(mockAdminService.getCompanies).not.toHaveBeenCalled();
    });

    it('should return 401 without role header', async () => {
      const response = await request(app)
        .get('/api/v1/admin/companies')
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('POST /api/v1/admin/companies', () => {
    it('should create company successfully', async () => {
      const newCompany: Company = { id: '3', name: 'Company C' };
      mockAdminService.createCompany.mockResolvedValue(newCompany);

      const response = await request(app)
        .post('/api/v1/admin/companies')
        .set(adminHeaders)
        .send({ name: 'Company C' })
        .expect(201);

      expect(response.body.data).toEqual(newCompany);
      expect(response.body.message).toBe('Company created successfully');
      expect(mockAdminService.createCompany).toHaveBeenCalledWith({ name: 'Company C' });
    });

    it('should return 400 for invalid input', async () => {
      const response = await request(app)
        .post('/api/v1/admin/companies')
        .set(adminHeaders)
        .send({ name: '' })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(mockAdminService.createCompany).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /api/v1/admin/companies/:id', () => {
    it('should delete company successfully', async () => {
      mockAdminService.deleteCompany.mockResolvedValue();

      const response = await request(app)
        .delete('/api/v1/admin/companies/1')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Company deleted successfully');
      expect(mockAdminService.deleteCompany).toHaveBeenCalledWith('1');
    });
  });

  describe('GET /api/v1/admin/teams', () => {
    it('should return teams successfully', async () => {
      const mockTeams: Team[] = [
        { id: '1', name: 'Team A' },
        { id: '2', name: 'Team B' },
      ];
      mockAdminService.getTeams.mockResolvedValue(mockTeams);

      const response = await request(app)
        .get('/api/v1/admin/teams')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.data).toEqual(mockTeams);
      expect(response.body.meta.count).toBe(2);
    });
  });

  describe('POST /api/v1/admin/teams', () => {
    it('should create team successfully', async () => {
      const newTeam: Team = { id: '3', name: 'Team C' };
      mockAdminService.createTeam.mockResolvedValue(newTeam);

      const response = await request(app)
        .post('/api/v1/admin/teams')
        .set(adminHeaders)
        .send({ name: 'Team C' })
        .expect(201);

      expect(response.body.data).toEqual(newTeam);
      expect(response.body.message).toBe('Team created successfully');
    });
  });

  describe('DELETE /api/v1/admin/teams/:id', () => {
    it('should delete team successfully', async () => {
      mockAdminService.deleteTeam.mockResolvedValue();

      const response = await request(app)
        .delete('/api/v1/admin/teams/1')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(mockAdminService.deleteTeam).toHaveBeenCalledWith('1');
    });
  });

  describe('GET /api/v1/admin/projects', () => {
    it('should return projects successfully', async () => {
      const mockProjects: Project[] = [
        { id: '1', name: 'Project A' },
        { id: '2', name: 'Project B' },
      ];
      mockAdminService.getProjects.mockResolvedValue(mockProjects);

      const response = await request(app)
        .get('/api/v1/admin/projects')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.data).toEqual(mockProjects);
      expect(response.body.meta.count).toBe(2);
    });
  });

  describe('POST /api/v1/admin/projects', () => {
    it('should create project successfully', async () => {
      const newProject: Project = { id: '3', name: 'Project C' };
      mockAdminService.createProject.mockResolvedValue(newProject);

      const response = await request(app)
        .post('/api/v1/admin/projects')
        .set(adminHeaders)
        .send({ name: 'Project C' })
        .expect(201);

      expect(response.body.data).toEqual(newProject);
      expect(response.body.message).toBe('Project created successfully');
    });
  });

  describe('DELETE /api/v1/admin/projects/:id', () => {
    it('should delete project successfully', async () => {
      mockAdminService.deleteProject.mockResolvedValue();

      const response = await request(app)
        .delete('/api/v1/admin/projects/1')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(mockAdminService.deleteProject).toHaveBeenCalledWith('1');
    });
  });

  describe('GET /api/v1/admin/agents', () => {
    it('should return agents successfully', async () => {
      const mockAgents: Agent[] = [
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
      ];
      mockAdminService.getAgents.mockResolvedValue(mockAgents);

      const response = await request(app)
        .get('/api/v1/admin/agents')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.data).toEqual(mockAgents);
      expect(response.body.meta.count).toBe(1);
    });

    it('should filter agents by companyId', async () => {
      const mockAgents: Agent[] = [];
      mockAdminService.getAgents.mockResolvedValue(mockAgents);

      await request(app)
        .get('/api/v1/admin/agents')
        .set(adminHeaders)
        .query({ companyId: '1' })
        .expect(200);

      expect(mockAdminService.getAgents).toHaveBeenCalledWith({ companyId: '1', teamId: undefined });
    });
  });

  describe('POST /api/v1/admin/agents', () => {
    it('should create agent successfully', async () => {
      const newAgent: Agent = {
        id: '2',
        firstname: 'Jane',
        lastname: 'Smith',
        email: 'redacted@example.com',
        phone: '000-000-0000',
        role: 'Agent',
        company: 'Company A',
        project: ['Project A'],
      };
      mockAdminService.createAgent.mockResolvedValue(newAgent);

      const response = await request(app)
        .post('/api/v1/admin/agents')
        .set(adminHeaders)
        .send({
          firstname: 'Jane',
          lastname: 'Smith',
          email: 'redacted@example.com',
          phone: '000-000-0000',
          role: 'Agent',
          company: 'Company A',
          project: ['Project A'],
        })
        .expect(201);

      expect(response.body.data).toEqual(newAgent);
      expect(response.body.message).toBe('Agent created successfully');
    });

    it('should return 400 for invalid email', async () => {
      const response = await request(app)
        .post('/api/v1/admin/agents')
        .set(adminHeaders)
        .send({
          firstname: 'Jane',
          lastname: 'Smith',
          email: 'invalid-email',
          phone: '000-000-0000',
          role: 'Agent',
          company: 'Company A',
          project: ['Project A'],
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('DELETE /api/v1/admin/agents/:id', () => {
    it('should delete agent successfully', async () => {
      mockAdminService.deleteAgent.mockResolvedValue();

      const response = await request(app)
        .delete('/api/v1/admin/agents/1')
        .set(adminHeaders)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(mockAdminService.deleteAgent).toHaveBeenCalledWith('1');
    });

    it('should return 409 when agent has associated calls', async () => {
      // Create an error that matches ConflictError structure
      const error = Object.assign(new Error('Cannot delete agent: 5 calls are associated'), {
        name: 'ConflictError',
      });
      mockAdminService.deleteAgent.mockRejectedValue(error);

      const response = await request(app)
        .delete('/api/v1/admin/agents/1')
        .set(adminHeaders)
        .expect(409);

      expect(response.body.error.code).toBe('CONFLICT');
      expect(response.body.error.message).toContain('calls are associated');
    });
  });
});

