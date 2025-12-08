/**
 * US28: Cost Monitoring Component
 *
 * Displays estimated analysis costs using transparent formulas.
 * This is a READ-ONLY MOCK implementation - clearly labeled as such per PRD.
 */

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Info, ChevronDown, ChevronUp } from "lucide-react";
import { calculateCostFromStatistics } from "@/lib/cost-calculations";
import type { StatisticsResponse } from "@/types/statistics";

interface CostMonitoringProps {
  statistics: StatisticsResponse;
}

export function CostMonitoring({ statistics }: CostMonitoringProps) {
  const [showFormula, setShowFormula] = useState(false);

  // Calculate cost estimate
  const costEstimate = useMemo(
    () => calculateCostFromStatistics(statistics),
    [statistics]
  );

  return (
    <Card
      data-testid="cost-monitoring"
      className="border-primary/30 bg-primary/5"
      aria-label="Cost monitoring estimates"
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-lg font-semibold">
              Cost Monitoring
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
          Estimated analysis costs based on call volume and duration. These
          calculations are frontend-only estimates using mock rates and are not
          connected to actual billing systems.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Formula Display - Collapsible */}
        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <button
            onClick={() => setShowFormula(!showFormula)}
            className="flex items-center justify-between w-full gap-2 text-left hover:opacity-80 transition-opacity"
            aria-expanded={showFormula}
            aria-controls="cost-formula-content"
          >
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <p className="text-sm font-semibold text-foreground">
                Cost Formula
              </p>
            </div>
            {showFormula ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            )}
          </button>
          {showFormula && (
            <div
              id="cost-formula-content"
              className="mt-3 pt-3 border-t border-border"
            >
              <code className="text-sm text-foreground block bg-background px-2 py-1 rounded border border-border">
                Total Cost = Total Calls × Average Duration (min) × Rate per
                Minute
              </code>
            </div>
          )}
        </div>

        {/* Cost Breakdown */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Cost Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Total Calls */}
            <div className="bg-background border border-input rounded-lg p-4">
              <div className="text-sm text-muted-foreground mb-1">
                Total Calls
              </div>
              <div className="text-2xl font-bold text-foreground">
                {costEstimate.totalCalls.toLocaleString()}
              </div>
            </div>

            {/* Average Duration */}
            <div className="bg-background border border-input rounded-lg p-4">
              <div className="text-sm text-muted-foreground mb-1">
                Avg Duration
              </div>
              <div className="text-2xl font-bold text-foreground">
                {costEstimate.isPlaceholder ? (
                  <span className="text-muted-foreground">N/A</span>
                ) : (
                  <>{costEstimate.averageDurationMinutes?.toFixed(1)} min</>
                )}
              </div>
              {costEstimate.isPlaceholder && (
                <div className="text-xs text-muted-foreground mt-1">
                  Duration data unavailable
                </div>
              )}
            </div>

            {/* Rate per Minute */}
            <div className="bg-background border border-input rounded-lg p-4">
              <div className="text-sm text-muted-foreground mb-1">
                Rate per Minute
              </div>
              <div className="text-2xl font-bold text-foreground">
                ${costEstimate.ratePerMinute.toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Mock rate
              </div>
            </div>

            {/* Total Estimated Cost */}
            <div className="bg-background border border-primary/50 rounded-lg p-4 bg-primary/5">
              <div className="text-sm text-muted-foreground mb-1">
                Total Estimated Cost
              </div>
              <div className="text-2xl font-bold text-primary">
                {costEstimate.isPlaceholder ? (
                  <span className="text-muted-foreground">N/A</span>
                ) : (
                  <>
                    $
                    {costEstimate.totalCost?.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </>
                )}
              </div>
              {costEstimate.isPlaceholder && (
                <div className="text-xs text-muted-foreground mt-1">
                  Cannot calculate without duration data
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Placeholder Notice */}
        {costEstimate.isPlaceholder && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-amber-800 dark:text-amber-200 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                  Duration Data Unavailable
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                  Average call duration is not available in the current
                  statistics data. Cost estimates cannot be calculated without
                  this information. If duration data becomes available, the cost
                  calculation will update automatically.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Mock Notice */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-blue-800 dark:text-blue-200 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">
                Mock Calculation
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                This is a prototype feature using mock rates and estimates.
                Actual billing may differ based on real usage patterns, contract
                terms, and service-level agreements. No actual charges are
                incurred through this interface.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
