/**
 * US23: Automated Coaching Recommendations Engine
 *
 * Generates 1-3 actionable coaching recommendations per call based on:
 * - Failed scorecard questions
 * - Flag severity (high/medium)
 * - Sentiment trends (declining)
 * - Low scores (<75%)
 * - Critical anomalies
 *
 * This is a PROTOTYPE implementation - client-side heuristic only.
 * No backend writes, no persistence.
 */

import type { Call } from "@/types/call";
import type { CoachingRecommendation } from "@/types/recommendations";

/**
 * Generate coaching recommendations for a call
 * Returns 1-3 recommendations prioritized by severity
 */
export function generateCoachingRecommendations(
  call: Call
): CoachingRecommendation[] {
  const recommendations: CoachingRecommendation[] = [];

  // Get the effective score (final if overridden, otherwise AI)
  const finalScore = call.scores?.finalScore;
  const aiScore = call.scores?.aiScore;
  const scoreSource =
    typeof finalScore === "number"
      ? { value: finalScore, label: "final", field: "scores.finalScore" }
      : typeof aiScore === "number"
        ? { value: aiScore, label: "AI", field: "scores.aiScore" }
        : null;
  const effectiveScore = scoreSource?.value;

  // 1. Check for critical score threshold (<75% = Red flag per PRD)
  if (scoreSource && scoreSource.value < 75) {
    recommendations.push({
      id: `score-low-${call.callId}`,
      title: "Address Low Performance Score",
      description: `The call scored ${scoreSource.value}%, which is below the acceptable threshold of 75%. Focus on improving core quality metrics across all evaluation categories.`,
      priority: "high",
      category: "Process",
      evidence: `Based on ${scoreSource.label} score of ${scoreSource.value}% (threshold: <75% triggers red flag)`,
      sourceFields: [scoreSource.field],
    });
  }

  // 2. Check for high-severity flags
  const highSeverityFlags = call.flags?.filter((f) => f.severity === "high") ?? [];
  if (highSeverityFlags.length > 0) {
    const flagDescriptions = highSeverityFlags
      .map((f) => `${f.code}: ${f.description}`)
      .join("; ");
    recommendations.push({
      id: `flags-high-${call.callId}`,
      title: "Resolve High-Severity Issues",
      description: `This call has ${highSeverityFlags.length} high-severity flag(s). Address these critical issues immediately: ${flagDescriptions}`,
      priority: "high",
      category: "Compliance",
      evidence: `Based on ${highSeverityFlags.length} high-severity flag(s): ${highSeverityFlags.map((f) => f.code).join(", ")}`,
      sourceFields: ["flags"],
    });
  }

  // 3. Check for failed scorecard questions
  const failedQuestions = call.scoreCard.groups.flatMap((group) =>
    group.questions
      .filter((q) => q.result === "Fail")
      .map((q) => ({
        question: q.text,
        group: group.groupName,
        tag: q.tag,
        justification: q.justification,
      }))
  );

  if (failedQuestions.length > 0) {
    // Group by category/group for better recommendations
    const groupedFailures = failedQuestions.reduce(
      (acc, f) => {
        if (!acc[f.group]) {
          acc[f.group] = [];
        }
        acc[f.group].push(f);
        return acc;
      },
      {} as Record<string, typeof failedQuestions>
    );

    // Create recommendation for the most critical group
    const topGroup = Object.entries(groupedFailures).sort(
      (a, b) => b[1].length - a[1].length
    )[0];

    if (topGroup) {
      const [groupName, failures] = topGroup;
      const exampleFailure = failures[0];
      recommendations.push({
        id: `scorecard-fail-${call.callId}-${groupName}`,
        title: `Improve ${groupName} Performance`,
        description: `${failures.length} evaluation criteria failed in the ${groupName} category. Example: "${exampleFailure.question}". Review the scorecard details and focus on meeting these requirements.`,
        priority: failures.length >= 2 ? "high" : "medium",
        category: getCategoryFromGroup(groupName),
        evidence: `Based on ${failures.length} failed scorecard question(s) in "${groupName}": ${failures.map((f) => f.tag).join(", ")}`,
        sourceFields: ["scoreCard.groups", "scoreCard.questions"],
      });
    }
  }

  // 4. Check for declining sentiment trends
  const decliningSentiment = call.sentimentAnalisys.sentiment.filter(
    (s) => s.trend === "declining"
  );
  if (decliningSentiment.length > 0) {
    const customerDeclining = decliningSentiment.find(
      (s) => s.speaker === "Customer"
    );
    if (customerDeclining) {
      recommendations.push({
        id: `sentiment-declining-${call.callId}`,
        title: "Address Declining Customer Sentiment",
        description: `Customer sentiment showed a declining trend during the call (average score: ${customerDeclining.averageScore.toFixed(1)}). Focus on active listening, empathy, and problem resolution to improve customer experience.`,
        priority: "medium",
        category: "Customer Experience",
        evidence: `Based on sentiment analysis: Customer trend is "declining" with average score ${customerDeclining.averageScore.toFixed(1)}`,
        sourceFields: ["sentimentAnalisys.sentiment"],
      });
    }
  }

  // 5. Check for critical anomalies
  if (call.anomaly?.flag === "Red" && call.anomaly.justification.length > 0) {
    const anomalyReasons = call.anomaly.justification.join("; ");
    recommendations.push({
      id: `anomaly-critical-${call.callId}`,
      title: "Investigate Critical Anomalies",
      description: `Critical anomalies detected: ${anomalyReasons}. These require immediate attention and may indicate systemic issues.`,
      priority: "high",
      category: "Process",
      evidence: `Based on anomaly detection: Red flag with ${call.anomaly.justification.length} justification(s)`,
      sourceFields: ["anomaly"],
    });
  }

  // 6. Check for medium-severity flags (if no high-priority items yet)
  if (recommendations.length < 3) {
    const mediumFlags = call.flags?.filter((f) => f.severity === "medium") ?? [];
    if (
      mediumFlags.length > 0 &&
      typeof effectiveScore === "number" &&
      effectiveScore >= 75
    ) {
      recommendations.push({
        id: `flags-medium-${call.callId}`,
        title: "Address Medium-Severity Issues",
        description: `This call has ${mediumFlags.length} medium-severity flag(s). While not critical, addressing these will improve overall quality: ${mediumFlags.map((f) => f.description).join("; ")}`,
        priority: "medium",
        category: "Process",
        evidence: `Based on ${mediumFlags.length} medium-severity flag(s): ${mediumFlags.map((f) => f.code).join(", ")}`,
        sourceFields: ["flags"],
      });
    }
  }

  // Sort by priority (high > medium > low) and limit to top 3
  const priorityOrder = { high: 3, medium: 2, low: 1 };
  return recommendations
    .sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
    .slice(0, 3);
}

/**
 * Map scorecard group name to recommendation category
 */
function getCategoryFromGroup(groupName: string): CoachingRecommendation["category"] {
  const name = groupName.toLowerCase();
  if (name.includes("compliance") || name.includes("verification") || name.includes("account")) {
    return "Compliance";
  }
  if (name.includes("customer") || name.includes("sentiment") || name.includes("experience")) {
    return "Customer Experience";
  }
  if (name.includes("communication") || name.includes("paraphrase") || name.includes("assurance")) {
    return "Communication";
  }
  if (name.includes("technical") || name.includes("solving") || name.includes("issue")) {
    return "Technical";
  }
  return "Process";
}

