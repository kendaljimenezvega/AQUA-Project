/**
 * Unit tests for US23: Coaching Recommendations Engine
 */

import { describe, it, expect } from "vitest";
import { generateCoachingRecommendations } from "../coaching-recommendations";
import type { Call } from "@/types/call";

describe("generateCoachingRecommendations", () => {
  const baseCall: Call = {
    id: "test-call-1",
    transactionId: "tx-1",
    callId: "call-1",
    companyId: 1,
    projectId: 1,
    agentName: "Test Agent",
    audio: null,
    audioName: "test.mp3",
    audioSize: 1000,
    fileExtension: "mp3",
    transcription: {
      transcriptionText: "Test transcript",
      diarization: [],
    },
    processState: "done",
    processDate: "2024-01-01",
    baseCallDetails: [],
    scoreCard: {
      groups: [],
    },
    sentimentAnalisys: {
      sentiment: [],
      summary: "",
    },
    anomaly: {
      flag: "Green",
      justification: [],
    },
  };

  it("should return empty array when call has no issues", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 95,
        finalScore: null,
        confidence: 0.9,
      },
      flags: [],
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations).toEqual([]);
  });

  it("should generate recommendation for low score (<75%)", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 70,
        finalScore: null,
        confidence: 0.8,
      },
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations[0].priority).toBe("high");
    expect(recommendations[0].title).toContain("Low Performance Score");
    expect(recommendations[0].sourceFields).toContain("scores.aiScore");
  });

  it("should generate recommendation for high-severity flags", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 85,
        finalScore: null,
        confidence: 0.9,
      },
      flags: [
        {
          code: "VERIFY_ACCOUNT",
          severity: "high",
          description: "Account not verified",
        },
      ],
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations.length).toBeGreaterThan(0);
    const highFlagRec = recommendations.find(
      (r) => r.title.includes("High-Severity")
    );
    expect(highFlagRec).toBeDefined();
    expect(highFlagRec?.priority).toBe("high");
    expect(highFlagRec?.category).toBe("Compliance");
  });

  it("should generate recommendation for failed scorecard questions", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 80,
        finalScore: null,
        confidence: 0.85,
      },
      scoreCard: {
        groups: [
          {
            groupId: 1,
            groupName: "Opening",
            questions: [
              {
                id: 1,
                text: "Did the agent verify the account?",
                score: 0,
                maxPoint: 10,
                evidences: [],
                justification: "No verification found",
                tag: "Account_Verification",
                result: "Fail",
              },
            ],
          },
        ],
      },
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations.length).toBeGreaterThan(0);
    const scorecardRec = recommendations.find((r) =>
      r.title.includes("Opening")
    );
    expect(scorecardRec).toBeDefined();
    expect(scorecardRec?.sourceFields).toContain("scoreCard.groups");
  });

  it("should generate recommendation for declining sentiment", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 85,
        finalScore: null,
        confidence: 0.9,
      },
      sentimentAnalisys: {
        sentiment: [
          {
            speaker: "Customer",
            averageScore: 0.3,
            trend: "declining",
            evidences: [],
          },
        ],
        summary: "Customer sentiment declined",
      },
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations.length).toBeGreaterThan(0);
    const sentimentRec = recommendations.find((r) =>
      r.title.includes("Declining Customer Sentiment")
    );
    expect(sentimentRec).toBeDefined();
    expect(sentimentRec?.category).toBe("Customer Experience");
  });

  it("should generate recommendation for critical anomalies", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 80,
        finalScore: null,
        confidence: 0.85,
      },
      anomaly: {
        flag: "Red",
        justification: ["Call ended abruptly", "Issue not resolved"],
      },
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations.length).toBeGreaterThan(0);
    const anomalyRec = recommendations.find((r) =>
      r.title.includes("Critical Anomalies")
    );
    expect(anomalyRec).toBeDefined();
    expect(anomalyRec?.priority).toBe("high");
  });

  it("should limit recommendations to 3", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 60,
        finalScore: null,
        confidence: 0.7,
      },
      flags: [
        { code: "FLAG1", severity: "high", description: "Issue 1" },
        { code: "FLAG2", severity: "high", description: "Issue 2" },
        { code: "FLAG3", severity: "medium", description: "Issue 3" },
      ],
      scoreCard: {
        groups: [
          {
            groupId: 1,
            groupName: "Opening",
            questions: [
              {
                id: 1,
                text: "Question 1",
                score: 0,
                maxPoint: 10,
                evidences: [],
                justification: "Failed",
                tag: "TAG1",
                result: "Fail",
              },
            ],
          },
        ],
      },
      anomaly: {
        flag: "Red",
        justification: ["Critical issue"],
      },
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations.length).toBeLessThanOrEqual(3);
  });

  it("should prioritize high priority recommendations", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 65,
        finalScore: null,
        confidence: 0.7,
      },
      flags: [
        { code: "FLAG1", severity: "medium", description: "Medium issue" },
      ],
    };

    const recommendations = generateCoachingRecommendations(call);
    // Low score should be high priority
    const highPriorityRec = recommendations.find((r) => r.priority === "high");
    expect(highPriorityRec).toBeDefined();
  });

  it("should use finalScore when available", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 80,
        finalScore: 65,
        confidence: 0.8,
      },
    };

    const recommendations = generateCoachingRecommendations(call);
    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations[0].sourceFields).toContain("scores.finalScore");
  });
});

