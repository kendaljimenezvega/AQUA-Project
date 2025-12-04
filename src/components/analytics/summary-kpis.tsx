import { Users } from "lucide-react";
import type { StatisticsResponse } from "@/types/statistics";

interface SummaryKPIsProps {
  statistics?: StatisticsResponse | null;
}

export function SummaryKPIs({ statistics }: SummaryKPIsProps = {}) {
  return (
    <div className="bg-background border border-input rounded-lg p-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-foreground">
          <Users className="h-4 w-4 text-foreground" />
          <span className="text-sm font-semibold tracking-wide">
            SUMMARY KPIs
          </span>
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
              value={
                statistics
                  ? `${Math.round(
                      statistics.data.flaggedCalls.byLevel.low.percentage
                    )}%`
                  : "67%"
              }
              suffix="Positive"
            />
          </div>

          <div className="bg-background border border-input rounded-lg p-4">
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
}: {
  label: string;
  value: string;
  change?: string;
  suffix?: string;
  positive?: boolean;
  neutral?: boolean;
}) {
  return (
    <div className="bg-background border border-input rounded-lg p-4">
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
