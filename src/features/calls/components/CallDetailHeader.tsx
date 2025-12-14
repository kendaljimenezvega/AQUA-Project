import { Link } from "react-router-dom";
import { ChevronLeft, AlertTriangle } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Call } from "@/types/call";

type AnalysisStatus = "queued" | "processing" | "done" | "failed";

function AnalysisStatusBadge({ processState }: { processState: string }) {
  const getStatus = (state: string): AnalysisStatus => {
    const normalized = state.toLowerCase();
    if (normalized.includes("queued")) return "queued";
    if (
      normalized.includes("processing") ||
      normalized.includes("in_progress") ||
      normalized.includes("in-progress")
    )
      return "processing";
    if (normalized.includes("failed") || normalized.includes("error"))
      return "failed";
    return "done";
  };

  const status = getStatus(processState);
  const statusLabels: Record<AnalysisStatus, string> = {
    queued: "Queued",
    processing: "Processing",
    done: "Completed",
    failed: "Failed",
  };

  const statusColors: Record<AnalysisStatus, string> = {
    queued:
      "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800",
    processing:
      "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800",
    done: "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800",
    failed:
      "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800",
  };

  return (
    <Badge variant="outline" className={`${statusColors[status]} font-normal`}>
      Analysis: {statusLabels[status]}
    </Badge>
  );
}

export function CallDetailHeader({
  call,
  reviewDate,
  isCritical,
  canSeeCritical,
  hasHighSeverityFlags,
  effectiveScore,
}: {
  call: Call;
  reviewDate: string;
  isCritical: boolean;
  canSeeCritical: boolean;
  hasHighSeverityFlags: boolean;
  effectiveScore: number;
}) {
  return (
    <>
      {/* Header Section - matching Call Library layout */}
      <div className="space-y-4 self-stretch">
        <div className="flex justify-between items-start self-stretch">
          {/* Back Button - positioned where "Call Library" title is */}
          <Link
            to={ROUTES.CALLS}
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft className="h-4 w-4 opacity-50" />
            <span className="text-sm font-medium text-primary">
              Back to Calls
            </span>
          </Link>
        </div>
      </div>

      {/* Page Title */}
      <div className="flex items-start gap-2.5 w-full flex-wrap">
        <h1 className="text-3xl font-semibold leading-9 text-foreground">
          ID: {call.id || call.callId}
        </h1>
      </div>

      {/* Subtitle */}
      <div className="self-stretch justify-start flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          {/* FR4: Analysis Status Display */}
          <AnalysisStatusBadge processState={call.processState} />
          <span className="text-primary text-base font-normal font-['Inter'] leading-7">
            | Reviewed by {call.qcFeedback?.lastUpdatedBy || "System"} |{" "}
            {reviewDate} |{" "}
          </span>
        </div>
        <span className="text-primary text-base font-normal font-['Inter'] leading-7">
          Powered by AQUA AI Scoring Engine — Results may require human review.
        </span>
      </div>

      {/* US27: Critical Alert Banner (only visible to QC and Supervisor) */}
      {isCritical && canSeeCritical && (
        <Card className="w-full border-destructive bg-destructive/10">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="destructive"
                    className="bg-destructive text-destructive-foreground"
                  >
                    Critical
                  </Badge>
                  <span className="text-destructive font-semibold text-base">
                    Action Required
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  This call has {hasHighSeverityFlags ? "Red flags" : ""}
                  {hasHighSeverityFlags && effectiveScore < 75 ? " and " : ""}
                  {effectiveScore < 75
                    ? `a score below 75% (${effectiveScore.toFixed(0)}%)`
                    : ""}
                  . Immediate review recommended.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

