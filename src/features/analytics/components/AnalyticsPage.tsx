import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { AnalyticsHeader } from "@/components/analytics/analytics-header";
import { SummaryKPIs } from "@/components/analytics/summary-kpis";
import { QACategoriesPerformance } from "@/components/analytics/qa-categories-performance";
import { AIHumanAlignment } from "@/components/analytics/ai-human-alignment";
import { useStatistics } from "../hooks/useStatistics";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Download, FileJson } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useProfileStore } from "@/store/profileStore";
import { ROUTES } from "@/constants/routes";
import { exportAsCSV, exportAsJSON } from "@/lib/statistics-export";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { StatisticsFilters } from "@/types/statistics";
import { OrganizationInsights } from "./OrganizationInsights";
import { CostMonitoring } from "./CostMonitoring";
import { GamificationPanel } from "./GamificationPanel";

const ANALYTICS_FILTERS_STORAGE_KEY = "analytics-filters";
const PROTOTYPE_FEATURES_STORAGE_KEY = "prototype-features-enabled";

export function AnalyticsPage() {
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  // FR5: Role-based access control
  // CSS (supervisor) - full access
  // QC - limited (if API supports required filters)
  // CSA - hidden
  // Viewer - charts-only (no drill into transcripts)
  const isSupervisor = selectedProfile?.id === "supervisor";
  const isQC = selectedProfile?.id === "qc";
  const isCSA = selectedProfile?.id === "csa";
  const isViewer = selectedProfile?.id === "viewer";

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

  // Prototype features toggle (controls all components with Prototype tag)
  const [prototypeEnabled, setPrototypeEnabled] = useLocalStorage<boolean>(
    PROTOTYPE_FEATURES_STORAGE_KEY,
    false
  );

  // Export handlers (US26)
  const handleExportCSV = () => {
    if (statistics) {
      exportAsCSV(statistics, filters);
    }
  };

  const handleExportJSON = () => {
    if (statistics) {
      exportAsJSON(statistics, filters);
    }
  };

  // Hide Analytics from CSA
  if (isCSA) {
    return <Navigate to={ROUTES.CALLS} replace />;
  }

  // Allow Supervisor and QC (QC access is limited by API filter support)
  // Allow Viewer (charts-only mode)
  const hasAccess = isSupervisor || isQC || isViewer;

  if (!hasAccess) {
    return <Navigate to={ROUTES.CALLS} replace />;
  }

  return (
    <div data-testid="analytics-page" className="space-y-6">
      {/* FR5: Viewer mode indicator */}
      {isViewer && (
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700"
              >
                Limited Viewer Mode
              </Badge>
              <span className="text-sm text-muted-foreground">
                Charts and aggregated data only. No access to call details or
                transcripts.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <AnalyticsHeader filters={filters} onFiltersChange={setFilters} />
        </div>
        {/* US26: Export buttons - only show when statistics are available */}
        {!loading && !error && statistics && statistics.data.totalCalls > 0 && (
          <div className="flex items-center gap-2 pt-8">
            <Button
              onClick={handleExportCSV}
              disabled={!statistics}
              className="flex items-center gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              aria-label="Export statistics as CSV"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </Button>
            <Button
              onClick={handleExportJSON}
              disabled={!statistics}
              className="flex items-center gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              aria-label="Export statistics as JSON"
            >
              <FileJson className="h-4 w-4" />
              <span>Export JSON</span>
            </Button>
          </div>
        )}
      </div>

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
          {/* FR5: Viewer sees charts only, no drill-through */}
          <SummaryKPIs
            statistics={statistics}
            filters={filters}
            isViewer={isViewer}
          />

          {/* Prototype Features Toggle */}
          <div className="flex items-center justify-end gap-2">
            <span className="text-sm text-muted-foreground">
              Show prototype features
            </span>
            <Switch
              id="prototype-toggle"
              checked={prototypeEnabled}
              onCheckedChange={setPrototypeEnabled}
              aria-label="Toggle prototype features"
            />
          </div>

          {/* US30: Gamification Panel - only show if prototype enabled */}
          {prototypeEnabled && (
            <GamificationPanel statistics={statistics.data} />
          )}

          {/* US28 & US24: Cost Monitoring and Strategic Insights side by side - only show if prototype enabled */}
          {prototypeEnabled && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CostMonitoring statistics={statistics} />
              <OrganizationInsights
                statistics={statistics.data}
                filters={filters}
              />
            </div>
          )}
          {/* FR5: Viewer can see QA categories and AI alignment charts */}
          <QACategoriesPerformance statistics={statistics} filters={filters} />
          <AIHumanAlignment statistics={statistics} filters={filters} />
        </>
      )}
    </div>
  );
}
