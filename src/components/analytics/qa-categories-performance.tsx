import { Users } from "lucide-react";
import type { StatisticsResponse, StatisticsFilters } from "@/types/statistics";

interface QACategoriesPerformanceProps {
  statistics?: StatisticsResponse | null;
  filters?: StatisticsFilters;
}

export function QACategoriesPerformance({
  statistics,
  filters: _filters = {},
}: QACategoriesPerformanceProps = {}) {
  // Calculate team performance from score distribution
  const scoreDistribution = statistics?.data.scoreDistribution;
  const avgScore = statistics?.data.scores.average ?? 0;

  // Calculate trend from trendByDate if available
  const trendByDate = statistics?.data.trendByDate ?? [];
  const trendValue =
    trendByDate.length >= 2
      ? trendByDate[trendByDate.length - 1].avgScore - trendByDate[0].avgScore
      : 0;
  const trendPositive = trendValue >= 0;
  const trendDisplay =
    trendValue !== 0
      ? `${trendPositive ? "+" : ""}${Math.round(trendValue)}%`
      : "No change";

  // Get agent performance from API
  const agentPerformanceData = statistics?.data.byAgent ?? [];

  // Calculate average QA score from agents
  const avgQAScore =
    agentPerformanceData.length > 0
      ? Math.round(
          agentPerformanceData.reduce((sum, agent) => sum + agent.avgScore, 0) /
            agentPerformanceData.length
        )
      : 0;

  // Find weakest performing agent
  const weakestAgent =
    agentPerformanceData.length > 0
      ? agentPerformanceData.reduce((weakest, current) =>
          current.avgScore < weakest.avgScore ? current : weakest
        )
      : null;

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

            {scoreDistribution ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground">
                        <th className="pb-3 font-medium">Category</th>
                        <th className="pb-3 font-medium">Count</th>
                        <th className="pb-3 font-medium">Percentage</th>
                        <th className="pb-3 font-medium">Score Range</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-border">
                        <td className="py-3 text-foreground">Excellent</td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.excellent.count}
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.excellent.percentage}%
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.excellent.range}
                        </td>
                      </tr>
                      <tr className="border-t border-border">
                        <td className="py-3 text-foreground">Good</td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.good.count}
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.good.percentage}%
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.good.range}
                        </td>
                      </tr>
                      <tr className="border-t border-border">
                        <td className="py-3 text-foreground">
                          Needs Improvement
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.needsImprovement.count}
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.needsImprovement.percentage}%
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.needsImprovement.range}
                        </td>
                      </tr>
                      <tr className="border-t border-border">
                        <td className="py-3 text-foreground">Poor</td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.poor.count}
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.poor.percentage}%
                        </td>
                        <td className="py-3 text-foreground">
                          {scoreDistribution.poor.range}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-4 border-t border-border text-sm text-foreground">
                  <div className="flex items-center gap-4">
                    <span>
                      • Avg Score: <strong>{Math.round(avgScore)}%</strong>
                    </span>
                    {trendByDate.length >= 2 && (
                      <>
                        <span className="text-muted-foreground">|</span>
                        <span>
                          Trend:{" "}
                          <span
                            className={
                              trendPositive
                                ? "text-[#22c55e]"
                                : "text-[#ef4444]"
                            }
                          >
                            {trendPositive ? "▲" : "▼"} {trendDisplay}
                          </span>
                          {trendByDate.length > 0 &&
                            ` vs ${new Date(
                              trendByDate[0].date
                            ).toLocaleDateString("en-US", { month: "short" })}`}
                        </span>
                      </>
                    )}
                  </div>
                  {weakestAgent && (
                    <div className="mt-1">
                      <span>
                        • Lowest Performing Agent:{" "}
                        <strong>
                          {weakestAgent.agentName} (
                          {Math.round(weakestAgent.avgScore)}%)
                        </strong>
                      </span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground py-8 text-center">
                No performance data available
              </div>
            )}
          </div>

          {/* Agent Performance */}
          <div className="bg-background border border-input rounded-lg p-4">
            <h3 className="font-semibold text-foreground mb-4">
              Agent Performance
            </h3>

            {agentPerformanceData.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground">
                        <th className="pb-3 font-medium">Agent</th>
                        <th className="pb-3 font-medium">QA Score</th>
                        <th className="pb-3 font-medium">Calls</th>
                        <th className="pb-3 font-medium">Flagged</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agentPerformanceData.map((agent, idx) => (
                        <tr
                          key={agent.agentId || idx}
                          className="border-t border-border"
                        >
                          <td className="py-3 text-foreground">
                            {agent.agentName || "Unknown"}
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    agent.avgScore >= 90
                                      ? "bg-[#22c55e]"
                                      : agent.avgScore >= 75
                                      ? "bg-[#f97316]"
                                      : "bg-[#ef4444]"
                                  }`}
                                  style={{ width: `${agent.avgScore}%` }}
                                />
                              </div>
                              <span className="text-foreground">
                                {Math.round(agent.avgScore)}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 text-foreground">
                            {agent.callCount}
                          </td>
                          <td className="py-3 text-foreground">
                            {agent.flaggedCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-4 border-t border-border text-sm text-foreground">
                  <div>
                    • Avg QA Score: <strong>{avgQAScore}%</strong>
                  </div>
                  <div className="mt-1">
                    • Total Agents:{" "}
                    <strong>{agentPerformanceData.length}</strong>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground py-8 text-center">
                No agent performance data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
