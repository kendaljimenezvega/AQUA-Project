/**
 * Tests for Calls Feedback Routes
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import request from 'supertest';
import { createApp } from '../../app';
import * as callsService from '../../services/calls.service';
import type { QCFeedbackResult } from '../../services/calls.service';

// Mock the calls service
vi.mock('../../services/calls.service', async () => {
  const actual = await vi.importActual('../../services/calls.service');
  return {
    ...actual,
    saveQCFeedback: vi.fn(),
    getCallDetails: vi.fn(),
  };
});

const mockCallsService = callsService as {
  saveQCFeedback: MockedFunction<typeof callsService.saveQCFeedback>;
  getCallDetails: MockedFunction<typeof callsService.getCallDetails>;
};

describe('Calls Feedback Routes', () => {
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

  describe('POST /api/v1/calls/:callId/feedback', () => {
    const mockFeedbackResult: QCFeedbackResult = {
      callId: 'call-123',
      summary: 'Great call handling. Agent showed empathy and resolved issue quickly.',
      savedAt: '2024-01-01T00:00:00.000Z',
      savedBy: '1',
    };

    it('should save QC feedback successfully with QC role', async () => {
      mockCallsService.saveQCFeedback.mockResolvedValue(mockFeedbackResult);

      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(qcHeaders)
        .send({
          summary: 'Great call handling. Agent showed empathy and resolved issue quickly.',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockFeedbackResult);
      expect(mockCallsService.saveQCFeedback).toHaveBeenCalledWith(
        'call-123',
        'Great call handling. Agent showed empathy and resolved issue quickly.',
        '1'
      );
    });

    it('should return 403 without QC role', async () => {
      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(adminHeaders)
        .send({
          summary: 'Feedback text',
        })
        .expect(403);

      expect(response.body.error.code).toBe('FORBIDDEN');
      expect(mockCallsService.saveQCFeedback).not.toHaveBeenCalled();
    });

    it('should return 401 without role header', async () => {
      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .send({
          summary: 'Feedback text',
        })
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should return 400 for empty summary', async () => {
      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(qcHeaders)
        .send({
          summary: '',
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(mockCallsService.saveQCFeedback).not.toHaveBeenCalled();
    });

    it('should return 400 for summary exceeding 2000 characters', async () => {
      const longSummary = 'a'.repeat(2001);
      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(qcHeaders)
        .send({
          summary: longSummary,
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(mockCallsService.saveQCFeedback).not.toHaveBeenCalled();
    });

    it('should return 400 for missing summary', async () => {
      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(qcHeaders)
        .send({})
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 404 when call is not found', async () => {
      const { NotFoundError } = require('../../utils/errors');
      mockCallsService.saveQCFeedback.mockRejectedValue(
        new NotFoundError('Call not found: call-123')
      );

      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(qcHeaders)
        .send({
          summary: 'Feedback text',
        })
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
      expect(response.body.error.message).toContain('Call not found');
    });

    it('should return 501 when write is not supported', async () => {
      const { WriteNotSupportedError } = require('../../utils/errors');
      mockCallsService.saveQCFeedback.mockRejectedValue(
        new WriteNotSupportedError('QC feedback saving is not available in this environment')
      );

      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(qcHeaders)
        .send({
          summary: 'Feedback text',
        })
        .expect(501);

      expect(response.body.error.code).toBe('WRITE_NOT_SUPPORTED');
      expect(response.body.error.message).toContain('not available');
      expect(response.body.error.requestId).toBeDefined();
    });

    it('should handle service errors', async () => {
      mockCallsService.saveQCFeedback.mockRejectedValue(new Error('Service error'));

      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(qcHeaders)
        .send({
          summary: 'Feedback text',
        })
        .expect(500);

      expect(response.body.error.code).toBe('INTERNAL_ERROR');
      expect(response.body.error.message).toBe('An unexpected error occurred');
      expect(response.body.error.requestId).toBeDefined();
    });

    it('should save feedback without userId', async () => {
      const resultWithoutUser: QCFeedbackResult = {
        ...mockFeedbackResult,
        savedBy: 'unknown',
      };
      mockCallsService.saveQCFeedback.mockResolvedValue(resultWithoutUser);

      const headersWithoutUser = {
        'x-role-name': 'Quality Control',
        'x-role-id': '1',
        // No x-user-id header
      };

      const response = await request(app)
        .post('/api/v1/calls/call-123/feedback')
        .set(headersWithoutUser)
        .send({
          summary: 'Feedback text',
        })
        .expect(200);

      expect(response.body.data.savedBy).toBe('unknown');
      expect(mockCallsService.saveQCFeedback).toHaveBeenCalledWith(
        'call-123',
        'Feedback text',
        undefined
      );
    });
  });
});





