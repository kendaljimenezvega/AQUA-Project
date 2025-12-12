import { Users } from "lucide-react";
import { Line, LineChart, XAxis, YAxis, ResponsiveContainer } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Switch } from "@/components/ui/switch";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { StatisticsResponse, StatisticsFilters } from "@/types/statistics";

interface AIHumanAlignmentProps {
  statistics?: StatisticsResponse | null;
  filters?: StatisticsFilters;
}

const PROTOTYPE_MOCK_DATA_KEY = "ai-human-alignment-mock-data-enabled";

// Mock data for prototype demonstration
const alignmentData = [
  { month: "Jan", alignment: 85 },
  { month: "Feb", alignment: 92 },
  { month: "Mar", alignment: 78 },
  { month: "Apr", alignment: 70 },
  { month: "May", alignment: 75 },
  { month: "Jun", alignment: 80 },
];

const overridesData = [
  { reviewer: "QC_Maria", type: "Score Adjustment", count: 12 },
  { reviewer: "TL_Jorge", type: "Compliance", count: 8 },
  { reviewer: "SA_Paula", type: "Annotation", count: 7 },
  { reviewer: "System", type: "Auto Correction", count: 4 },
];

export function AIHumanAlignment({
  statistics: _statistics,
  filters: _filters = {},
}: AIHumanAlignmentProps = {}) {
  // Toggle for showing mock prototype data
  const [showMockData, setShowMockData] = useLocalStorage<boolean>(
    PROTOTYPE_MOCK_DATA_KEY,
    false
  );
  return (
    <div className="bg-background border border-input rounded-lg p-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-foreground">
            <Users className="h-4 w-4 text-foreground" />
            <span className="text-sm font-semibold tracking-wide">
              AI-HUMAN ALIGNMENT & REVIEWER OVERRIDES
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Show mock data
            </span>
            <Switch
              id="ai-alignment-mock-toggle"
              checked={showMockData}
              onCheckedChange={setShowMockData}
              aria-label="Toggle mock prototype data"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* AI-Human Alignment Chart */}
          <div className="bg-background border border-input rounded-lg p-4">
            <h3 className="font-semibold text-foreground mb-4">
              AI-Human Alignment Over Time
            </h3>

            {showMockData ? (
              <>
                <ChartContainer
                  config={{
                    alignment: {
                      label: "Alignment",
                      color: "#f97316",
                    },
                  }}
                  className="h-[200px] w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={alignmentData}
                      margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                    >
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "hsl(var(--muted-foreground))",
                          fontSize: 12,
                        }}
                      />
                      <YAxis
                        domain={[60, 100]}
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "hsl(var(--muted-foreground))",
                          fontSize: 12,
                        }}
                        tickFormatter={(value) => `${value}%`}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="alignment"
                        stroke="#f97316"
                        strokeWidth={2}
                        dot={{ fill: "#f97316", strokeWidth: 0, r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>

                <div className="mt-4 pt-4 border-t border-border text-sm text-foreground">
                  <div>
                    • Period: <strong>Jan → Feb → Mar</strong>
                  </div>
                  <div className="mt-1 flex items-center gap-4">
                    <span>
                      • Avg Alignment: <strong>89%</strong>
                    </span>
                    <span className="text-muted-foreground">|</span>
                    <span>
                      Trend: <span className="text-[#22c55e]">▲ +4%</span> vs
                      Jan
                    </span>
                  </div>
                </div>

                <div className="mt-4 bg-muted rounded-lg p-3 text-sm text-foreground">
                  <div>• Stable upward trend in alignment.</div>
                  <div>• Small dips during manual QA validation.</div>
                </div>
              </>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">
                <div className="text-center">
                  <p className="mb-2">No alignment data available</p>
                  <p className="text-xs">
                    This feature requires an API endpoint that tracks AI-human
                    score alignment over time.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Overrides by Reviewer */}
          <div className="bg-background border border-input rounded-lg p-4">
            <h3 className="font-semibold text-foreground mb-4">
              Overrides by Reviewer
            </h3>

            {showMockData ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[#0d9488]">
                        <th className="pb-3 font-medium">Reviewer</th>
                        <th className="pb-3 font-medium">Type</th>
                        <th className="pb-3 font-medium text-right">Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overridesData.map((row, idx) => (
                        <tr key={idx} className="border-t border-border">
                          <td className="py-3 text-foreground">
                            {row.reviewer}
                          </td>
                          <td className="py-3 text-foreground">{row.type}</td>
                          <td className="py-3 text-foreground text-right">
                            {row.count}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-4 border-t border-border text-sm text-foreground">
                  <div>
                    • Total Overrides: <strong>31</strong>
                  </div>
                  <div className="mt-1">
                    • Highest Reviewer: <strong>QC_Maria</strong>
                  </div>
                </div>

                <div className="mt-4 bg-muted rounded-lg p-3 text-sm text-foreground">
                  <div>• 65% of overrides resolved.</div>
                  <div>• Common cause: tone mismatch.</div>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                <div className="space-y-2">
                  <p>No override statistics available</p>
                  <p className="text-xs">
                    This feature requires an API endpoint that aggregates
                    override data by reviewer.
                    <br />
                    Toggle "Show mock data" above to see a prototype
                    demonstration.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
