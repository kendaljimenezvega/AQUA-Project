/**
 * US24: Organization-level Suggestive Actions Component
 *
 * Displays strategic insights based on aggregated statistics.
 * This is a PROTOTYPE implementation - clearly labeled as such per PRD.
 */

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Users, AlertTriangle, BarChart3, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { generateOrganizationInsights, generateDrillthroughUrl } from "@/lib/organization-insights";
import { redactPII } from "@/lib/pii-redaction";
import type { StatisticsData, StatisticsFilters } from "@/types/statistics";
import { ROUTES } from "@/constants/routes";

interface OrganizationInsightsProps {
  statistics: StatisticsData;
  filters: StatisticsFilters;
}

/**
 * Priority color mapping
 */
const priorityColors = {
  high: "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700",
  medium: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700",
  low: "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700",
};

/**
 * Category icon mapping
 */
const categoryIcons = {
  "Flag Patterns": AlertTriangle,
  "Agent Performance": Users,
  "Recurring Issues": TrendingUp,
  "Score Trends": BarChart3,
};

export function OrganizationInsights({
  statistics,
  filters,
}: OrganizationInsightsProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Generate insights using the engine
  const insights = useMemo(
    () => generateOrganizationInsights(statistics, filters),
    [statistics, filters]
  );

  // Don't render if no insights
  if (insights.length === 0) {
    return null;
  }

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <Card
      data-testid="organization-insights"
      className="border-primary/30 bg-primary/5"
      aria-label="Organization-level insights"
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-lg font-semibold">
              Strategic Insights & Actions
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700"
          >
            Prototype
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          AI-powered strategic recommendations based on aggregated call data. These
          insights are generated client-side and are not persisted.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.map((insight) => {
          const CategoryIcon = categoryIcons[insight.category] || TrendingUp;
          const drillthroughUrl = generateDrillthroughUrl(
            ROUTES.CALLS,
            insight.drillthroughParams
          );
          const isExpanded = expandedIds.has(insight.id);

          return (
            <Card
              key={insight.id}
              className={`border-l-4 cursor-pointer transition-all ${
                insight.priority === "high"
                  ? "border-l-red-500"
                  : insight.priority === "medium"
                  ? "border-l-yellow-500"
                  : "border-l-blue-500"
              }`}
              onClick={() => toggleExpand(insight.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 flex items-center gap-2 flex-wrap">
                    <CategoryIcon
                      className="h-4 w-4 text-muted-foreground shrink-0"
                      aria-hidden="true"
                    />
                    <h4 className="font-semibold text-base">{insight.title}</h4>
                    <Badge
                      variant="outline"
                      className={priorityColors[insight.priority]}
                    >
                      {insight.priority.toUpperCase()}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {insight.category}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(insight.id);
                    }}
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? "Collapse" : "Expand"} insight details`}
                    className="shrink-0"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {isExpanded && (
                  <div
                    className="mt-4 pt-4 border-t space-y-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="text-sm text-foreground">{redactPII(insight.description)}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs font-medium">
                        Impact: {redactPII(insight.impact)}
                      </Badge>
                    </div>
                    <details className="text-xs">
                      <summary className="cursor-pointer text-muted-foreground hover:text-foreground font-medium">
                        View evidence
                      </summary>
                      <p className="mt-2 text-muted-foreground pl-4 border-l-2 border-muted">
                        {redactPII(insight.evidence)}
                      </p>
                    </details>
                    <div className="flex justify-end pt-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                      >
                        <Link
                          to={drillthroughUrl}
                          aria-label={`Drill through to calls: ${insight.title}`}
                        >
                          View Related Calls
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </CardContent>
    </Card>
  );
}

