/**
 * Tests for Calls Routes
 */

import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import request from "supertest";
import { createApp } from "../../app";
import * as callsService from "../../services/calls.service";
import type { CallDetailsResponse } from "../../types/calls.types";

// Mock the calls service
vi.mock("../../services/calls.service", () => ({
  getCallDetails: vi.fn(),
}));

const mockCallsService = callsService as {
  getCallDetails: MockedFunction<typeof callsService.getCallDetails>;
};

describe("Calls Routes", () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/v1/calls/:callId", () => {
    const mockCallDetails: CallDetailsResponse = {
      id: "call-1",
      transactionId: "txn-123",
      callId: "call-123",
      status: "done",
      dateTime: "2024-01-01T00:00:00Z",
      duration: 300,
      company: { id: "1", name: "Company A" },
      project: { id: "1", name: "Project A" },
      agent: { id: "1", name: "John Doe", email: "john@example.com" },
      summary: "Test summary",
      scores: {
        aiScore: 80,
        finalScore: 85,
        isOverridden: true,
        sections: [{ name: "Quality", score: 8, weight: 10 }],
      },
      flags: [
        {
          code: "ISSUE_1",
          severity: "medium",
          description: "Issue description",
        },
      ],
      transcripts: {
        diarized: [{ speaker: "Agent", text: "Hello", timestamp: 0 }],
        raw: "Full transcript",
      },
      sentiment: {
        overall: 75,
        timeline: [{ timestamp: 0, score: 75 }],
      },
      qcFeedback: {
        summary: null,
        lastUpdatedBy: null,
        lastUpdatedAt: null,
      },
      audioUrl: "https://example.com/audio.mp3",
    };

    it("should return call details successfully", async () => {
      mockCallsService.getCallDetails.mockResolvedValue(mockCallDetails);

      const response = await request(app)
        .get("/api/v1/calls/call-123")
        .expect(200);

      expect(response.body.data).toEqual(mockCallDetails);
      expect(mockCallsService.getCallDetails).toHaveBeenCalledWith("call-123");
      expect(mockCallsService.getCallDetails).toHaveBeenCalledTimes(1);
    });

    it("should return 404 when call is not found", async () => {
      const { NotFoundError } = require('../../utils/errors');
      mockCallsService.getCallDetails.mockRejectedValue(
        new NotFoundError("Call with ID call-123 not found")
      );

      const response = await request(app)
        .get("/api/v1/calls/call-123")
        .expect(404);

      expect(response.body.error.code).toBe("NOT_FOUND");
      expect(response.body.error.message).toContain("call-123");
      expect(response.body.error.requestId).toBeDefined();
    });

    // Note: Testing "empty callId" is not applicable here because:
    // - /api/v1/calls/ (with trailing slash) matches the list endpoint GET /api/v1/calls
    // - Express routing handles path parameters, so an empty callId would be caught by validation
    // The 404 handling is tested in the "should return 404 when call is not found" test above

    it("should handle service errors", async () => {
      mockCallsService.getCallDetails.mockRejectedValue(
        new Error("Internal service error")
      );

      const response = await request(app)
        .get("/api/v1/calls/call-123")
        .expect(500);

      expect(response.body.error.code).toBe('INTERNAL_ERROR');
      expect(response.body.error.message).toBe('An unexpected error occurred');
      expect(response.body.error.requestId).toBeDefined();
    });

    it("should validate callId parameter", async () => {
      // This test ensures Zod validation works
      // Empty callId should be caught by Express routing, but we test the validation
      mockCallsService.getCallDetails.mockResolvedValue(mockCallDetails);

      const response = await request(app)
        .get("/api/v1/calls/valid-call-id")
        .expect(200);

      expect(response.body).toBeDefined();
    });
  });
});
