import { Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import type { StatisticsResponse, StatisticsFilters } from "@/types/statistics";
import {
  statisticsFiltersToCallFilters,
  buildCallsLibraryUrl,
} from "@/lib/drillthrough-helpers";

interface SummaryKPIsProps {
  statistics?: StatisticsResponse | null;
  filters?: StatisticsFilters;
  isViewer?: boolean;
}

export function SummaryKPIs({
  statistics,
  filters = {},
  isViewer = false,
}: SummaryKPIsProps = {}) {
  const navigate = useNavigate();

  // Get score source for disclosure badge
  const scoreSource = statistics?.data.scores.source;
  const getSourceLabel = (source?: "ai" | "final" | "mixed") => {
    switch (source) {
      case "final":
        return "Using Final Score";
      case "ai":
        return "Using AI Score";
      case "mixed":
        return "Using Mixed Scores";
      default:
        return null;
    }
  };

  return (
    <div className="bg-background border border-input rounded-lg p-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-foreground">
          <Users className="h-4 w-4 text-foreground" />
          <span className="text-sm font-semibold tracking-wide">
            SUMMARY KPIs
          </span>
          {scoreSource && (
            <Badge variant="outline" className="ml-2 text-xs">
              {getSourceLabel(scoreSource)}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
            <KPICard
              label="QA Score"
              value={
                statistics
                  ? `${Math.round(statistics.data.scores.average)}%`
                  : "91%"
              }
              change={statistics ? undefined : "+3%"}
              positive={statistics ? undefined : true}
              onClick={() => {
                // FR5: Viewer cannot drill through to call details
                if (isViewer) return;

                // Determine score range based on average
                const avgScore = statistics?.data.scores.average || 0;
                let scoreRange:
                  | "excellent"
                  | "good"
                  | "needsImprovement"
                  | "poor"
                  | undefined;
                if (avgScore >= 90) scoreRange = "excellent";
                else if (avgScore >= 80) scoreRange = "good";
                else if (avgScore >= 65) scoreRange = "needsImprovement";
                else scoreRange = "poor";

                // FR5: Pass score source context in drill-through
                const callFilters = statisticsFiltersToCallFilters(filters);
                const url = buildCallsLibraryUrl(callFilters, {
                  scoreRange,
                  scoreSource: statistics?.data.scores.source,
                });
                navigate(url);
              }}
              clickable={!!statistics && !isViewer}
            />
            <KPICard
              label="Resolution"
              value={statistics ? "N/A" : "92%"}
              change={statistics ? undefined : "+1%"}
              positive={statistics ? undefined : true}
            />
            <KPICard
              label="AHT"
              value={statistics ? "N/A" : "214s"}
              change={statistics ? undefined : "(-15s)"}
              neutral={statistics ? undefined : true}
            />
            <KPICard
              label="Overrides"
              value={
                statistics ? String(statistics.data.flaggedCalls.total) : "27"
              }
              suffix="Total"
            />
            <KPICard
              label="Confidence"
              value={statistics ? "N/A" : "0.83"}
              change={statistics ? undefined : "+1%"}
              positive={statistics ? undefined : true}
            />
            <KPICard
              label="Sentiment"
              value={statistics ? "N/A" : "67%"}
              suffix={statistics ? undefined : "Positive"}
            />
          </div>

          <div className="bg-background border border-input rounded-lg p-4 space-y-4">
            {/* Top Recurring Issues */}
            {statistics &&
              statistics.data.topIssues &&
              statistics.data.topIssues.length > 0 && (
                <div>
                  <h3 className="font-semibold text-foreground mb-3">
                    Top Recurring Issues
                  </h3>
                  <ul className="space-y-2 text-sm text-foreground">
                    {statistics.data.topIssues.slice(0, 5).map((issue, idx) => (
                      <li
                        key={idx}
                        className="flex items-start justify-between gap-2"
                      >
                        <span className="flex-1">{issue.issue}</span>
                        <span className="text-muted-foreground">
                          {issue.count} ({Math.round(issue.percentage)}%)
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {/* Percent Flagged by Type */}
            {statistics && statistics.data.flaggedCalls.byLevel && (
              <div>
                <h3 className="font-semibold text-foreground mb-3">
                  Flagged by Severity
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-foreground">High</span>
                    <span className="text-destructive font-medium">
                      {statistics.data.flaggedCalls.byLevel.high.count} (
                      {Math.round(
                        statistics.data.flaggedCalls.byLevel.high.percentage
                      )}
                      %)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-foreground">Medium</span>
                    <span className="text-amber-500 font-medium">
                      {statistics.data.flaggedCalls.byLevel.medium.count} (
                      {Math.round(
                        statistics.data.flaggedCalls.byLevel.medium.percentage
                      )}
                      %)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-foreground">Low</span>
                    <span className="text-muted-foreground font-medium">
                      {statistics.data.flaggedCalls.byLevel.low.count} (
                      {Math.round(
                        statistics.data.flaggedCalls.byLevel.low.percentage
                      )}
                      %)
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Insights & Highlights (fallback if no statistics) */}
            {!statistics && (
              <div>
                <h3 className="font-semibold text-foreground mb-3">
                  Insights & Highlights
                </h3>
                <ul className="space-y-2 text-sm text-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-muted-foreground">•</span>
                    <span>Overall performance steady across Feb.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-muted-foreground">•</span>
                    <span>"Closing" remains weakest category.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-muted-foreground">•</span>
                    <span>
                      AI Alignment: 89%{" "}
                      <span className="text-[#22c55e]">▲ +4%</span> vs January
                    </span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({
  label,
  value,
  change,
  suffix,
  positive,
  neutral,
  onClick,
  clickable = false,
}: {
  label: string;
  value: string;
  change?: string;
  suffix?: string;
  positive?: boolean;
  neutral?: boolean;
  onClick?: () => void;
  clickable?: boolean;
}) {
  return (
    <div
      onClick={clickable ? onClick : undefined}
      className={`bg-background border border-input rounded-lg p-4 ${
        clickable
          ? "cursor-pointer hover:border-primary hover:shadow-md transition-all"
          : ""
      }`}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable && onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      aria-label={clickable ? `View calls for ${label}` : undefined}
    >
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-xl font-bold text-foreground">{value}</span>
        {change && (
          <span
            className={`text-sm ${
              positive
                ? "text-[#22c55e]"
                : neutral
                ? "text-muted-foreground"
                : "text-[#ef4444]"
            }`}
          >
            {positive && "▲ "}
            {change}
          </span>
        )}
        {suffix && (
          <span className="text-sm text-muted-foreground">{suffix}</span>
        )}
      </div>
    </div>
  );
}
