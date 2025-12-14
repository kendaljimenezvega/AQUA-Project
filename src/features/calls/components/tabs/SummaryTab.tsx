import type { Call } from "@/types/call";

import { Cpu } from "lucide-react";

import { redactPII } from "@/lib/pii-redaction";
import {
  AIScoringBreakdown,
  CustomerSentimentOverview,
  DetectedAnomalies,
  RelatedContext,
} from "../sections/SummarySections";

export function SummaryTab({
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
  const sentimentSummary = call.sentimentAnalisys?.summary || "";
  const sentimentData = call.sentimentAnalisys?.sentiment || [];
  const hasSummary = sentimentSummary.length > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full">
      {/* Left Column */}
      <div className="flex flex-col gap-4 sm:gap-5 w-full min-w-0">
        {/* AI Summary Card */}
        <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
            <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
              AI Summary
            </h2>
          </div>
          <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7">
            {hasSummary ? (
              <>
                <p className="mb-3 sm:mb-4 break-words">
                  {redactPII(sentimentSummary)}
                </p>
                <p className="mb-1 font-medium">Immediate Summarization:</p>
                <ul className="space-y-0.5 text-sm sm:text-base">
                  <li>• Topic: {call.audioName || "N/A"}</li>
                  <li>• Resolution: ✅ Completed</li>
                  <li>• Tone: Positive and reassuring</li>
                  <li>• Escalation: No</li>
                  <li>• Duration impact: Normal</li>
                </ul>
              </>
            ) : (
              <p className="text-muted-foreground">Summary not available</p>
            )}
          </div>
        </div>

        {/* AI Scoring Breakdown Card */}
        <AIScoringBreakdown
          call={call}
          aiScore={aiScore}
          finalScore={finalScore}
          confidence={confidence}
        />
      </div>

      {/* Right Column */}
      <div className="flex flex-col gap-4 sm:gap-5 w-full min-w-0">
        {/* Customer Sentiment Overview Card */}
        <CustomerSentimentOverview call={call} sentimentData={sentimentData} />

        {/* Detected Anomalies Card */}
        <DetectedAnomalies call={call} />

        {/* Related Context Card */}
        <RelatedContext call={call} />
      </div>
    </div>
  );
}

