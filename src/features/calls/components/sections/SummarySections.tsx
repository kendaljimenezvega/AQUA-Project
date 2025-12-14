import { Cpu, Smile } from "lucide-react";

import { Button } from "@/components/ui/button";
import { redactPII } from "@/lib/pii-redaction";
import type { Call, SentimentAnalysis } from "@/types/call";
import { AnomalyBadge } from "../ui/AnomalyBadge";
import { SentimentIcon } from "../ui/SentimentIcon";
import { SentimentLegend } from "../ui/SentimentLegend";

export function CustomerSentimentOverview({
  call: _call,
  sentimentData,
}: {
  call: Call;
  sentimentData: SentimentAnalysis[];
}) {
  if (!sentimentData || sentimentData.length === 0) {
    return (
      <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <Smile className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
            Customer Sentiment Overview
          </h2>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">
          Sentiment data not available
        </p>
      </div>
    );
  }

  // Mock sentiment timeline data - would come from API
  const sentimentTimeline = [
    { time: 0, type: "sad" as const },
    { time: 2, type: "calm" as const },
    { time: 4, type: "upset" as const },
    { time: 6, type: "calm" as const },
    { time: 8, type: "happy" as const },
    { time: 12, type: "grateful" as const },
  ];

  const sentimentDistribution = [
    { label: "Sad", percentage: 14.3, color: "bg-orange-500" },
    { label: "Upset", percentage: 14.3, color: "bg-red-600" },
    { label: "Calm", percentage: 28.6, color: "bg-stone-400" },
    { label: "Happy", percentage: 28.6, color: "bg-emerald-500" },
    { label: "", percentage: 14.3, color: "bg-teal-400" },
  ];

  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <Smile className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
          Customer Sentiment Overview
        </h2>
      </div>

      {/* Sentiment Scale */}
      <div className="relative h-[52px] mb-4 sm:mb-6 overflow-x-auto">
        <svg
          className="absolute left-5 top-3 w-[calc(100%-40px)] h-px"
          viewBox="0 0 639 1"
        >
          <line
            x1="0"
            y1="0.5"
            x2="639"
            y2="0.5"
            stroke="currentColor"
            className="text-muted-foreground"
            strokeWidth="1"
          />
        </svg>

        <div className="flex justify-between items-start absolute left-0 top-0 w-full">
          {sentimentTimeline.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 w-6">
              <SentimentIcon type={item.type} />
              <span className="text-sm text-foreground">{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sentiment Bar Chart */}
      <div className="flex h-4 sm:h-5 rounded-full overflow-hidden mb-4 sm:mb-6">
        {sentimentDistribution.map((item, idx) => (
          <div
            key={idx}
            className={item.color}
            style={{ width: `${item.percentage}%` }}
          ></div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 sm:gap-y-3 px-1 mb-4 sm:mb-6">
        {sentimentDistribution.map((item, idx) => (
          <SentimentLegend
            key={idx}
            color={item.color.replace("bg-", "")}
            label={
              item.label
                ? `${item.label} ${item.percentage}%`
                : `${item.percentage}%`
            }
          />
        ))}
      </div>

      {/* Summary */}
      <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7 space-y-1">
        <p>
          <span className="font-bold">Overall:</span> Positive
        </p>
        <p className="break-words">
          <span className="font-bold">Trend:</span> Neutral → Positive
          (Recovered)
        </p>
        <p>
          <span className="font-bold">Customer emotion:</span> mild frustration
          early, satisfaction at close
        </p>
        <p>
          <span className="font-bold">Agent tone:</span> calm and confident
        </p>
      </div>
    </div>
  );
}

export function AIScoringBreakdown({
  call,
  aiScore,
  finalScore,
  confidence,
}: {
  call: Call;
  aiScore: number;
  finalScore: number;
  confidence: number;
}) {
  // Calculate group scores with null checks
  const scoreCard = call.scoreCard || { groups: [] };
  const groups = scoreCard.groups || [];

  if (groups.length === 0) {
    return (
      <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
            AI Scoring Breakdown
          </h2>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">
          Score data not available
        </p>
      </div>
    );
  }

  const groupScores = groups.map((group) => {
    const questions = group.questions || [];
    const groupScore = questions.reduce((sum, q) => sum + q.score, 0);
    const groupMax = questions.reduce((sum, q) => sum + q.maxPoint, 0);
    const percentage =
      groupMax > 0 ? Math.round((groupScore / groupMax) * 100) : 0;
    // Estimate weight (this would ideally come from API)
    const weight = group.groupName?.includes("Opening")
      ? 10
      : group.groupName?.includes("Closing")
      ? 40
      : 25;
    return {
      name: group.groupName || "Unknown",
      aiScore: percentage,
      weight,
      finalScore: percentage, // TODO: Get from override
    };
  });

  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
          AI Scoring Breakdown
        </h2>
      </div>

      {/* Table - Responsive: scroll horizontally on mobile, full table on larger screens */}
      <div className="overflow-x-auto -mx-4 sm:mx-0 mb-4">
        <div className="inline-block min-w-full px-4 sm:px-0">
          <div className="grid grid-cols-4 gap-0 min-w-[600px] sm:min-w-0">
            {/* Headers */}
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                Group
              </p>
            </div>
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                AI
              </p>
            </div>
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                Weight
              </p>
            </div>
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                Final (%)
              </p>
            </div>

            {/* Rows */}
            {groupScores.map((group, idx) => {
              const isGood = group.finalScore >= 80;
              const isWarning = group.finalScore >= 65 && group.finalScore < 80;
              const barColor = isGood
                ? "bg-emerald-500"
                : isWarning
                ? "bg-amber-400"
                : "bg-red-500";

              return (
                <div key={idx} className="contents">
                  <div className="p-2 sm:p-3 border-b border-border">
                    <p className="text-xs sm:text-sm text-primary break-words">
                      {group.name}
                    </p>
                  </div>
                  <div className="p-2 sm:p-3 border-b border-border">
                    <p className="text-xs sm:text-sm text-foreground">
                      {group.aiScore}
                    </p>
                  </div>
                  <div className="p-2 sm:p-3 border-b border-border">
                    <p className="text-xs sm:text-sm text-foreground">
                      {group.weight}%
                    </p>
                  </div>
                  <div className="p-2 sm:p-3 border-b border-border">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="flex-1 h-3 sm:h-4 rounded-full bg-muted relative overflow-hidden min-w-[60px]">
                        <div
                          className={`absolute left-0 top-0 h-full rounded-l-full ${barColor}`}
                          style={{ width: `${group.finalScore}%` }}
                        ></div>
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-muted-foreground whitespace-nowrap">
                        {group.finalScore}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7 space-y-1">
        <p className="break-words">
          Overall AI Score: {aiScore} Final Score: {finalScore} ✅
        </p>
        <p>AI Confidence Average: {confidence.toFixed(2)}</p>
        <p className="font-bold">Agent's empathy +6% above team average</p>
      </div>
    </div>
  );
}

export function DetectedAnomalies({ call }: { call: Call }) {
  // Use flags with codes if available, otherwise fall back to anomaly justification
  const flags = call.flags || [];
  const anomaly = call.anomaly || { flag: "Green" as const, justification: [] };

  let flagItems: Array<{
    code: string;
    description: string;
    severity: "high" | "medium" | "low";
  }> = [];

  if (flags.length > 0) {
    // Use flags from BFF (with codes)
    flagItems = flags.map((flag) => ({
      code: flag.code,
      description: redactPII(flag.description),
      severity: flag.severity,
    }));
  } else if (anomaly.justification && anomaly.justification.length > 0) {
    // Fall back to anomaly justification (without codes)
    const severity =
      anomaly.flag === "Red"
        ? "high"
        : anomaly.flag === "Yellow"
        ? "medium"
        : "low";
    flagItems = anomaly.justification.map((j, idx) => ({
      code: `FLAG_${idx + 1}`,
      description: redactPII(j),
      severity,
    }));
  }

  if (flagItems.length === 0) {
    return (
      <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px] mb-3 sm:mb-4">
          Detected Anomalies
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          No flags detected
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px] mb-3 sm:mb-4">
        Detected Anomalies
      </h2>
      <div className="flex flex-col gap-2">
        {flagItems.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 flex-wrap">
            <span className="text-sm sm:text-base text-primary break-words">
              <span className="font-semibold">{item.code}</span> -{" "}
              {item.description}
            </span>
            <AnomalyBadge
              type={item.severity === "high" ? "critical" : "moderate"}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function RelatedContext({ call: _call }: { call: Call }) {
  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex justify-between items-center mb-3 sm:mb-4 flex-wrap gap-3">
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
          Related Context
        </h2>
        <Button variant="outline" className="text-xs sm:text-sm">
          View Agent Scorecard
        </Button>
      </div>
      <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7 mb-3 sm:mb-4 space-y-1">
        <p className="break-words">
          •{" "}
          <span className="font-bold">
            Agent's average final score this week:
          </span>{" "}
          84.3
        </p>
        <p>
          • <span className="font-bold">Team average:</span> 81.5
        </p>
        <p className="break-words">
          • <span className="font-bold">Category at risk:</span> Resolution (-6%
          vs avg)
        </p>
        <p>• 3 similar calls flagged this week.</p>
      </div>
      <div className="flex items-center gap-3 sm:gap-4 p-2 sm:p-3 rounded-lg bg-primary/10 flex-wrap">
        <p className="text-base text-primary">
          <span className="font-bold">Agent Trend (last 7 days):</span> 78 → 84
          → 85
        </p>
        <div className="flex items-center gap-1 px-2 py-0.5 rounded-md border border-border bg-background">
          <svg
            className="w-4 h-4"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 11.3333L6 7.33329L8.66667 9.99996L14 4.66663" />
            <path d="M9.3335 4.66663H14.0002V9.33329" />
          </svg>
          <span className="text-xs font-semibold text-foreground">+12.5%</span>
        </div>
      </div>
    </div>
  );
}
