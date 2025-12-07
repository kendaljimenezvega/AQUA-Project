/**
 * Integration tests for US23: CoachingRecommendations component
 */

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CoachingRecommendations } from "../CoachingRecommendations";
import type { Call } from "@/types/call";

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

describe("CoachingRecommendations", () => {
  it("should not render when no recommendations are generated", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 95,
        finalScore: null,
        confidence: 0.9,
      },
    };

    const { container } = render(<CoachingRecommendations call={call} />);
    expect(container.firstChild).toBeNull();
  });

  it("should render recommendations when call has issues", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 70,
        finalScore: null,
        confidence: 0.8,
      },
    };

    render(<CoachingRecommendations call={call} />);

    expect(
      screen.getByText("Automated Coaching Recommendations")
    ).toBeInTheDocument();
    expect(screen.getByText("Prototype")).toBeInTheDocument();
    expect(
      screen.getByText(/AI-powered suggestions based on call analysis/)
    ).toBeInTheDocument();
  });

  it("should display recommendation with priority badge", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 65,
        finalScore: null,
        confidence: 0.7,
      },
    };

    render(<CoachingRecommendations call={call} />);

    // Should show high priority recommendation
    expect(screen.getByText(/HIGH/i)).toBeInTheDocument();
  });

  it("should display recommendation category", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 70,
        finalScore: null,
        confidence: 0.8,
      },
    };

    render(<CoachingRecommendations call={call} />);

    // Should show category badge
    const categoryBadges = screen.getAllByText(/Process|Compliance|Customer Experience/i);
    expect(categoryBadges.length).toBeGreaterThan(0);
  });

  it("should allow expanding recommendation details", async () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 70,
        finalScore: null,
        confidence: 0.8,
      },
    };

    render(<CoachingRecommendations call={call} />);

    // Find expand button
    const expandButtons = screen.getAllByLabelText(/expand recommendation details/i);
    expect(expandButtons.length).toBeGreaterThan(0);

    // Click to expand
    expandButtons[0].click();

    // Should show evidence (wait for it to appear after expansion)
    await screen.findByText(/Evidence:/i);
    expect(screen.getByText(/Source Fields:/i)).toBeInTheDocument();
  });

  it("should handle multiple recommendations", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 60,
        finalScore: null,
        confidence: 0.7,
      },
      flags: [
        {
          code: "VERIFY_ACCOUNT",
          severity: "high",
          description: "Account not verified",
        },
      ],
      scoreCard: {
        groups: [
          {
            groupId: 1,
            groupName: "Opening",
            questions: [
              {
                id: 1,
                text: "Did the agent verify?",
                score: 0,
                maxPoint: 10,
                evidences: [],
                justification: "No verification",
                tag: "VERIFY",
                result: "Fail",
              },
            ],
          },
        ],
      },
    };

    render(<CoachingRecommendations call={call} />);

    // Should show multiple recommendations
    // Verify the component renders and shows recommendations
    expect(screen.getByTestId("coaching-recommendations")).toBeInTheDocument();

    // Check that we have at least one recommendation card (nested cards)
    const expandButtons = screen.getAllByLabelText(/expand recommendation details/i);
    expect(expandButtons.length).toBeGreaterThan(0);
    expect(expandButtons.length).toBeLessThanOrEqual(3); // Max 3 recommendations
  });

  it("should be accessible", () => {
    const call: Call = {
      ...baseCall,
      scores: {
        aiScore: 70,
        finalScore: null,
        confidence: 0.8,
      },
    };

    render(<CoachingRecommendations call={call} />);

    // Check ARIA labels
    expect(
      screen.getByLabelText("Automated coaching recommendations")
    ).toBeInTheDocument();
  });
});

