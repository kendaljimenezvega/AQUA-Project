import { useState, useEffect } from "react";
import { AnalyticsHeader } from "@/components/analytics/analytics-header";
import { SummaryKPIs } from "@/components/analytics/summary-kpis";
import { QACategoriesPerformance } from "@/components/analytics/qa-categories-performance";
import { AIHumanAlignment } from "@/components/analytics/ai-human-alignment";
import { useStatistics } from "../hooks/useStatistics";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import type { StatisticsFilters } from "@/types/statistics";

const ANALYTICS_FILTERS_STORAGE_KEY = "analytics-filters";

export function AnalyticsPage() {
  // Restore filters from sessionStorage on mount
  const [filters, setFilters] = useState<StatisticsFilters>(() => {
    try {
      const saved = sessionStorage.getItem(ANALYTICS_FILTERS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error("Failed to restore analytics filters:", error);
    }
    return {};
  });

  // Save filters to sessionStorage whenever they change
  useEffect(() => {
    try {
      sessionStorage.setItem(
        ANALYTICS_FILTERS_STORAGE_KEY,
        JSON.stringify(filters)
      );
    } catch (error) {
      console.error("Failed to save analytics filters:", error);
    }
  }, [filters]);

  const { statistics, loading, error } = useStatistics(filters);

  return (
    <div data-testid="analytics-page" className="space-y-6">
      <AnalyticsHeader filters={filters} onFiltersChange={setFilters} />

      {/* Loading state */}
      {loading && (
        <div
          data-testid="analytics-page-loading"
          aria-live="polite"
          aria-busy="true"
          aria-label="Loading statistics"
          className="flex items-center justify-center min-h-[400px]"
        >
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <Card
          data-testid="analytics-page-error"
          className="border-destructive/50"
        >
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-8 text-center max-w-md mx-auto">
              <AlertCircle
                className="h-12 w-12 text-destructive mb-4"
                aria-hidden="true"
              />
              <div
                role="alert"
                aria-live="assertive"
                aria-atomic="true"
                className="text-sm text-foreground"
              >
                No data available for the requested filter set
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state - when no data matches filters */}
      {!loading &&
        !error &&
        (!statistics || statistics.data.totalCalls === 0) && (
          <EmptyState
            title="No statistics available"
            description="No call data matches the current filters. Try adjusting your date range or filter criteria."
          />
        )}

      {/* Success state - render statistics */}
      {!loading && !error && statistics && statistics.data.totalCalls > 0 && (
        <>
          <SummaryKPIs statistics={statistics} filters={filters} />
          <QACategoriesPerformance statistics={statistics} filters={filters} />
          <AIHumanAlignment statistics={statistics} filters={filters} />
        </>
      )}
    </div>
  );
}
