import { Users } from "lucide-react";
import {
  SentimentIcon,
  sentimentConfig,
} from "@/components/common/SentimentIcon";
import type { StatisticsResponse, StatisticsFilters } from "@/types/statistics";

type SentimentType = "Happy" | "Sad" | "Calm" | "Grateful" | "Upset";

interface QACategoriesPerformanceProps {
  statistics?: StatisticsResponse | null;
  filters?: StatisticsFilters;
}

const teamPerformanceData = [
  { group: "Opening", ai: 100, weight: "10%", final: 100 },
  { group: "Paraphrasing & Ass...", ai: 90, weight: "25%", final: 90 },
  { group: "Solving the issue", ai: 85, weight: "25%", final: 90 },
  { group: "Closing", ai: 70, weight: "40%", final: 80 },
  { group: "Interaction health", ai: 70, weight: "40%", final: 80 },
];

const agentPerformanceData: Array<{
  agent: string;
  qaScore: number;
  aht: string;
  resolution: string;
  sentiment: SentimentType;
  overrides: number;
  change: string;
  positive: boolean;
}> = [
  {
    agent: "Andre Torres",
    qaScore: 100,
    aht: "178s",
    resolution: "93%",
    sentiment: "Happy",
    overrides: 1,
    change: "+2%",
    positive: true,
  },
  {
    agent: "Jean López",
    qaScore: 90,
    aht: "170s",
    resolution: "91%",
    sentiment: "Sad",
    overrides: 2,
    change: "+1%",
    positive: true,
  },
  {
    agent: "Emanuel Ruiz",
    qaScore: 85,
    aht: "160s",
    resolution: "87%",
    sentiment: "Calm",
    overrides: 4,
    change: "-3%",
    positive: false,
  },
  {
    agent: "Norbert Vega",
    qaScore: 70,
    aht: "291s",
    resolution: "85%",
    sentiment: "Grateful",
    overrides: 2,
    change: "-5%",
    positive: false,
  },
  {
    agent: "Ali Hassan",
    qaScore: 70,
    aht: "214s",
    resolution: "88%",
    sentiment: "Upset",
    overrides: 3,
    change: "-4%",
    positive: true,
  },
];

export function QACategoriesPerformance({
  statistics: _statistics,
  filters: _filters = {},
}: QACategoriesPerformanceProps = {}) {
  // Find weakest category for display
  const weakestCategory = teamPerformanceData.reduce((weakest, current) =>
    current.final < weakest.final ? current : weakest
  );

  return (
    <div className="bg-background border border-input rounded-lg p-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-foreground">
          <Users className="h-4 w-4 text-foreground" />
          <span className="text-sm font-semibold tracking-wide">
            QA CATEGORIES & AGENT PERFORMANCE
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Team Performance */}
          <div className="bg-background border border-input rounded-lg p-4">
            <h3 className="font-semibold text-foreground mb-4">
              Team Performance
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="pb-3 font-medium">Group</th>
                    <th className="pb-3 font-medium">AI</th>
                    <th className="pb-3 font-medium">Weight</th>
                    <th className="pb-3 font-medium">Final (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {teamPerformanceData.map((row, idx) => (
                    <tr key={idx} className="border-t border-border">
                      <td className="py-3 text-foreground">{row.group}</td>
                      <td className="py-3 text-foreground">{row.ai}</td>
                      <td className="py-3 text-foreground">{row.weight}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                row.final >= 90
                                  ? "bg-[#22c55e]"
                                  : "bg-[#f97316]"
                              }`}
                              style={{ width: `${row.final}%` }}
                            />
                          </div>
                          <span className="text-foreground">{row.final}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 pt-4 border-t border-border text-sm text-foreground">
              <div className="flex items-center gap-4">
                <span>
                  • Avg Score: <strong>81%</strong>
                </span>
                <span className="text-muted-foreground">|</span>
                <span>
                  Trend: <span className="text-[#22c55e]">▲ +2%</span> vs Jan
                </span>
              </div>
              <div className="mt-1">
                <span>
                  • Weakest Area:{" "}
                  <strong>
                    {weakestCategory.group} ({weakestCategory.final}%)
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Agent Performance */}
          <div className="bg-background border border-input rounded-lg p-4">
            <h3 className="font-semibold text-foreground mb-4">
              Agent Performance
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="pb-3 font-medium">Agent</th>
                    <th className="pb-3 font-medium">QA Score</th>
                    <th className="pb-3 font-medium">AHTs</th>
                    <th className="pb-3 font-medium">Resolution</th>
                    <th className="pb-3 font-medium">Sentiment</th>
                    <th className="pb-3 font-medium">Overrides</th>
                  </tr>
                </thead>
                <tbody>
                  {agentPerformanceData.map((row, idx) => (
                    <tr key={idx} className="border-t border-border">
                      <td className="py-3 text-foreground">{row.agent}</td>
                      <td className="py-3 text-foreground">{row.qaScore}</td>
                      <td className="py-3 text-foreground">{row.aht}</td>
                      <td className="py-3 text-foreground">{row.resolution}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <SentimentIcon
                            type={row.sentiment}
                            color={sentimentConfig[row.sentiment].bg}
                          />
                          <span className="text-foreground">
                            {row.sentiment}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="text-foreground">
                          {row.overrides}{" "}
                        </span>
                        <span
                          className={
                            row.positive ? "text-[#22c55e]" : "text-[#ef4444]"
                          }
                        >
                          {row.positive ? "▲" : "▼"} {row.change}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 pt-4 border-t border-border text-sm text-foreground">
              <div>
                • Avg QA Score: <strong>89%</strong>
              </div>
              <div className="mt-1">
                • Avg AHT: <strong>201s</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
