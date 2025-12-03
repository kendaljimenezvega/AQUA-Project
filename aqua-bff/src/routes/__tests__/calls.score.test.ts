/**
 * Tests for Calls Score Override Routes
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import request from 'supertest';
import { createApp } from '../../app';
import * as callsService from '../../services/calls.service';
import type { ScoreOverrideResult } from '../../services/calls.service';

// Mock the calls service
vi.mock('../../services/calls.service', async () => {
  const actual = await vi.importActual('../../services/calls.service');
  return {
    ...actual,
    overrideScore: vi.fn(),
    getCallDetails: vi.fn(),
  };
});

const mockCallsService = callsService as {
  overrideScore: MockedFunction<typeof callsService.overrideScore>;
  getCallDetails: MockedFunction<typeof callsService.getCallDetails>;
};

describe('Calls Score Override Routes', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Helper to set QC role headers
  const qcHeaders = {
    'x-role-name': 'Quality Control',
    'x-user-id': '1',
    'x-role-id': '1',
  };

  // Helper to set non-QC role headers
  const adminHeaders = {
    'x-role-name': 'Entity Administrator',
    'x-user-id': '2',
    'x-role-id': '2',
  };

  describe('PUT /api/v1/calls/:callId/score', () => {
    const mockScoreOverrideResult: ScoreOverrideResult = {
      callId: 'call-123',
      aiScore: 80,
      finalScore: 85,
      isOverridden: true,
      overriddenAt: '2024-01-01T00:00:00.000Z',
      overriddenBy: '1',
    };

    it('should override score successfully with QC role', async () => {
      mockCallsService.overrideScore.mockResolvedValue(mockScoreOverrideResult);

      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 85,
          reason: 'Adjusted based on context not captured by AI',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockScoreOverrideResult);
      expect(mockCallsService.overrideScore).toHaveBeenCalledWith(
        'call-123',
        85,
        'Adjusted based on context not captured by AI',
        '1'
      );
    });

    it('should override score without reason', async () => {
      const resultWithoutReason = { ...mockScoreOverrideResult, overriddenBy: '1' };
      mockCallsService.overrideScore.mockResolvedValue(resultWithoutReason);

      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 85,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(mockCallsService.overrideScore).toHaveBeenCalledWith(
        'call-123',
        85,
        undefined,
        '1'
      );
    });

    it('should return 403 without QC role', async () => {
      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(adminHeaders)
        .send({
          finalScore: 85,
        })
        .expect(403);

      expect(response.body.error.code).toBe('FORBIDDEN');
      expect(mockCallsService.overrideScore).not.toHaveBeenCalled();
    });

    it('should return 401 without role header', async () => {
      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .send({
          finalScore: 85,
        })
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should return 400 for score below 0', async () => {
      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: -1,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(mockCallsService.overrideScore).not.toHaveBeenCalled();
    });

    it('should return 400 for score above 100', async () => {
      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 101,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(mockCallsService.overrideScore).not.toHaveBeenCalled();
    });

    it('should return 400 for missing finalScore', async () => {
      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          reason: 'Some reason',
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for reason exceeding 500 characters', async () => {
      const longReason = 'a'.repeat(501);
      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 85,
          reason: longReason,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(mockCallsService.overrideScore).not.toHaveBeenCalled();
    });

    it('should return 404 when call is not found', async () => {
      const { NotFoundError } = require('../../utils/errors');
      mockCallsService.overrideScore.mockRejectedValue(
        new NotFoundError('Call not found: call-123')
      );

      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 85,
        })
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
      expect(response.body.error.message).toContain('Call not found');
    });

    it('should return 400 for validation error from service', async () => {
      const { ValidationError } = require('../../utils/errors');
      mockCallsService.overrideScore.mockRejectedValue(
        new ValidationError('Score must be between 0 and 100')
      );

      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 85,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.message).toContain('Score must be between 0 and 100');
    });

    it('should return 501 when write is not supported', async () => {
      const { WriteNotSupportedError } = require('../../utils/errors');
      mockCallsService.overrideScore.mockRejectedValue(
        new WriteNotSupportedError('Score override is not available in this environment')
      );

      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 85,
        })
        .expect(501);

      expect(response.body.error.code).toBe('WRITE_NOT_SUPPORTED');
      expect(response.body.error.message).toContain('not available');
      expect(response.body.error.requestId).toBeDefined();
    });

    it('should handle service errors', async () => {
      mockCallsService.overrideScore.mockRejectedValue(new Error('Service error'));

      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 85,
        })
        .expect(500);

      expect(response.body.error.code).toBe('INTERNAL_ERROR');
      expect(response.body.error.message).toBe('An unexpected error occurred');
      expect(response.body.error.requestId).toBeDefined();
    });

    it('should override score without userId', async () => {
      const resultWithoutUser: ScoreOverrideResult = {
        ...mockScoreOverrideResult,
        overriddenBy: 'unknown',
      };
      mockCallsService.overrideScore.mockResolvedValue(resultWithoutUser);

      const headersWithoutUser = {
        'x-role-name': 'Quality Control',
        'x-role-id': '1',
        // No x-user-id header
      };

      const response = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(headersWithoutUser)
        .send({
          finalScore: 85,
        })
        .expect(200);

      expect(response.body.data.overriddenBy).toBe('unknown');
      expect(mockCallsService.overrideScore).toHaveBeenCalledWith(
        'call-123',
        85,
        undefined,
        undefined
      );
    });

    it('should accept score at boundaries (0 and 100)', async () => {
      const resultMin: ScoreOverrideResult = {
        ...mockScoreOverrideResult,
        finalScore: 0,
      };
      mockCallsService.overrideScore.mockResolvedValue(resultMin);

      const responseMin = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 0,
        })
        .expect(200);

      expect(responseMin.body.data.finalScore).toBe(0);

      const resultMax: ScoreOverrideResult = {
        ...mockScoreOverrideResult,
        finalScore: 100,
      };
      mockCallsService.overrideScore.mockResolvedValue(resultMax);

      const responseMax = await request(app)
        .put('/api/v1/calls/call-123/score')
        .set(qcHeaders)
        .send({
          finalScore: 100,
        })
        .expect(200);

      expect(responseMax.body.data.finalScore).toBe(100);
    });
  });
});





