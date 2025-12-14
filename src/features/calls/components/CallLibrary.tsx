import { useState, useRef, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { StatsCards } from "@/components/call-library/stats-cards";
import { FiltersBar } from "@/components/call-library/filters-bar";
import { CallsTable } from "@/components/call-library/calls-table";
import { Pagination } from "@/components/call-library/pagination";
import { BottomPlayerBar } from "@/components/call-library/BottomPlayerBar";
import { UploadModal } from "@/features/upload/components/UploadModal";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { useCalls } from "../hooks/useCalls";
import { useCallStore } from "@/store/useCallStore";
import { useProfileStore } from "@/store/profileStore";
import { ingestAudio } from "@/api/audio";
import { parseCallsLibraryUrlParams } from "@/lib/drillthrough-helpers";
import type { CallRecord } from "@/lib/call-mappers";
import { ROUTES } from "@/constants/routes";
import {
  safeSessionStorageSet,
  safeSessionStorageGet,
  safeSessionStorageRemove,
} from "@/lib/browser-compatibility";
import { usePerformanceMonitor } from "@/hooks/usePerformanceMonitor";

export function CallLibrary() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [playingCall, setPlayingCall] = useState<CallRecord | null>(null);
  const { calls, loading, error, meta, refetch } = useCalls();
  const { qcChangeTimestamp, setFilters, filters } = useCallStore();
  const selectedProfile = useProfileStore((state) => state.selectedProfile);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const canFilterCritical =
    selectedProfile?.id === "qc" || selectedProfile?.id === "supervisor";
  const isCSA = selectedProfile?.id === "csa";

  // Performance monitoring (optional - for NFR1 compliance)
  const perfMonitor = usePerformanceMonitor({
    enabled: true,
    logToConsole: true,
  });

  // UI-based filtering for date type toggles and score range (client-side only)
  const filteredCalls = useMemo(() => {
    let result = calls;

    // Apply date filtering if date range is active
    if (
      filters.date_from &&
      filters.date_to &&
      filters.date_from !== "" &&
      filters.date_to !== ""
    ) {
      const includeCallCreation = filters.includeCallCreationDate ?? true;
      const includeAIAnalysis = filters.includeAIAnalysisDate ?? false;
      const includeManualReview = filters.includeManualReviewDate ?? false;

      // If no toggles are enabled, skip date filtering
      if (includeCallCreation || includeAIAnalysis || includeManualReview) {
        const dateFrom = new Date(filters.date_from);
        const dateTo = new Date(filters.date_to);
        dateTo.setHours(23, 59, 59, 999); // Include the entire end date

        result = result.filter((call) => {
          // Get the call date - use dateTime from CallRecord (mapped from CallListItem.dateTime)
          const callRecord = call as unknown as CallRecord;
          const callDate = new Date(callRecord.dateTime || "");

          if (isNaN(callDate.getTime())) {
            return false; // Skip calls with invalid dates
          }

          const isInRange = callDate >= dateFrom && callDate <= dateTo;

          // Filter based on enabled toggles
          if (includeCallCreation && isInRange) {
            return true;
          }
          if (includeAIAnalysis && isInRange) {
            return true;
          }
          if (includeManualReview && isInRange) {
            return true;
          }

          return false;
        });
      }
    }

    // Apply score filtering if score range is active
    if (filters.scoreMin !== undefined && filters.scoreMax !== undefined) {
      const scoreType = filters.scoreType || "ai";

      result = result.filter((call) => {
        const callRecord = call as unknown as CallRecord;
        let callScore: number | null | undefined;

        if (scoreType === "final") {
          // Use finalScore from CallRecord (mapped from CallListItem.finalScore)
          // Fallback to aiScore if finalScore is null
          callScore = callRecord.finalScore ?? callRecord.aiScore ?? null;
        } else {
          // Use aiScore from CallRecord (mapped from CallListItem.aiScore)
          callScore = callRecord.aiScore ?? null;
        }

        if (callScore === null || callScore === undefined) {
          return false; // Skip calls without scores
        }

        return callScore >= filters.scoreMin! && callScore <= filters.scoreMax!;
      });
    }

    // US27: Apply critical filter if "Show critical only" is enabled
    // and the current profile can access critical insights
    if (filters.showCriticalOnly === true && canFilterCritical) {
      result = result.filter((call) => {
        const callRecord = call as unknown as CallRecord;
        // Filter to show only calls where isCritical is explicitly true
        return callRecord.isCritical === true;
      });
    }

    // Return undefined if no filtering was applied (use original calls)
    const hasDateFilter =
      filters.date_from &&
      filters.date_to &&
      filters.date_from !== "" &&
      filters.date_to !== "";
    const hasScoreFilter =
      filters.scoreMin !== undefined && filters.scoreMax !== undefined;
    const hasCriticalFilter =
      canFilterCritical && filters.showCriticalOnly === true;

    if (!hasDateFilter && !hasScoreFilter && !hasCriticalFilter) {
      return undefined;
    }

    return result;
  }, [
    calls,
    filters.date_from,
    filters.date_to,
    filters.includeCallCreationDate,
    filters.includeAIAnalysisDate,
    filters.includeManualReviewDate,
    filters.scoreMin,
    filters.scoreMax,
    filters.scoreType,
    filters.showCriticalOnly, // US27: Critical filter dependency
    canFilterCritical,
  ]);

  // FR2a: Role-based access control for upload
  // Visible to: QC and Supervisor (CSS)
  // Hidden from: Viewer, CSA
  // Read-only for: Tenant Admin (uploads list only - handled separately if endpoint exists)
  const canUpload =
    selectedProfile?.id === "qc" || selectedProfile?.id === "supervisor";

  // FR3: Read-only mode indicators
  const isReadOnly =
    selectedProfile?.id === "viewer" || selectedProfile?.id === "tenant-admin";

  const handleUploadClick = () => {
    setIsUploadModalOpen(true);
  };

  const handleUpload = async (
    files: File[],
    metadata: {
      agentId: string | null;
      companyId: string | null;
      projectId: string | null;
    }
  ) => {
    // Validate metadata (should already be validated in modal, but double-check)
    if (!metadata.agentId || !metadata.companyId || !metadata.projectId) {
      throw new Error("Metadata is required for upload");
    }

    await ingestAudio(files, {
      agentId: metadata.agentId,
      companyId: metadata.companyId,
      projectId: metadata.projectId,
    });
  };

  // Save scroll position before navigating away
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (scrollContainerRef.current) {
        const scrollTop =
          scrollContainerRef.current.scrollTop || window.scrollY;
        // Use safe storage wrapper with error handling
        safeSessionStorageSet(
          "calls-library-scroll-position",
          scrollTop.toString()
        );
      }
    };

    // Save scroll position when navigating to call details
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("[data-call-row]")) {
        handleBeforeUnload();
      }
    };

    document.addEventListener("click", handleClick);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Restore scroll position on mount if returning from call details
  useEffect(() => {
    if (!loading && calls.length > 0) {
      // Use safe storage wrapper with error handling
      const savedScrollPosition = safeSessionStorageGet(
        "calls-library-scroll-position"
      );
      if (savedScrollPosition) {
        const scrollTop = parseInt(savedScrollPosition, 10);
        // Use setTimeout to ensure DOM is ready
        setTimeout(() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = scrollTop;
          } else {
            window.scrollTo(0, scrollTop);
          }
          // Clear after restoration using safe wrapper
          safeSessionStorageRemove("calls-library-scroll-position");
        }, 100);
      }
    }
  }, [loading, calls.length]);

  // Apply filters from URL parameters on mount (for drill-through from Analytics)
  useEffect(() => {
    const urlFilters = parseCallsLibraryUrlParams(searchParams);
    if (Object.keys(urlFilters).length > 0) {
      // Only apply if we have meaningful filters (more than just page/page_size defaults)
      const hasNonDefaultFilters =
        urlFilters.companyId ||
        urlFilters.projectId ||
        urlFilters.agentId ||
        urlFilters.date_from ||
        urlFilters.date_to ||
        urlFilters.flagged;

      if (hasNonDefaultFilters) {
        setFilters(urlFilters);
      }
    }
  }, [searchParams, setFilters]);

  // Auto-refresh calls list when QC changes occur (US6 requirement)
  useEffect(() => {
    if (qcChangeTimestamp !== null) {
      refetch();
    }
  }, [qcChangeTimestamp, refetch]);

  // Performance monitoring: Track Calls Library load time
  useEffect(() => {
    // Mark navigation start when component mounts
    perfMonitor.markNavigationStart("calls-library");

    // Mark navigation end when calls are loaded and rendered
    if (!loading && calls.length >= 0) {
      // Use setTimeout to ensure DOM is rendered
      setTimeout(() => {
        perfMonitor.markNavigationEnd("calls-library");
      }, 0);
    }
  }, [loading, calls.length, perfMonitor]);

  // Performance monitoring: Track filter changes
  const prevFiltersRef = useRef(filters);
  const filterStartTimeRef = useRef<number | null>(null);
  useEffect(() => {
    // Check if filters actually changed (not just initial render)
    const filtersChanged =
      JSON.stringify(prevFiltersRef.current) !== JSON.stringify(filters);

    if (filtersChanged && prevFiltersRef.current.page !== undefined) {
      perfMonitor.markFilterStart();
      filterStartTimeRef.current = Date.now();
    }

    // Mark filter end when loading completes and render is done
    if (filterStartTimeRef.current !== null && !loading) {
      const renderStart = Date.now();
      // Use requestAnimationFrame to ensure DOM is updated
      requestAnimationFrame(() => {
        const renderTime = Date.now() - renderStart;
        perfMonitor.markFilterEnd();

        // US18: Show loading state if render exceeds ~500ms
        if (renderTime > 500) {
          console.warn(
            `[Performance] Filter render exceeded 500ms: ${renderTime}ms`
          );
        }

        filterStartTimeRef.current = null;
      });
    }

    prevFiltersRef.current = filters;
  }, [filters, loading, perfMonitor]);

  // Performance monitoring: Track pagination changes
  const prevPageRef = useRef(filters.page);
  useEffect(() => {
    if (
      prevPageRef.current !== undefined &&
      filters.page !== prevPageRef.current
    ) {
      perfMonitor.markFilterStart(); // Reuse filter monitoring for pagination
      const paginationStart = Date.now();

      if (!loading) {
        requestAnimationFrame(() => {
          const paginationTime = Date.now() - paginationStart;
          perfMonitor.markFilterEnd();

          if (paginationTime > 1000) {
            console.warn(
              `[Performance] Pagination render exceeded 1s: ${paginationTime}ms`
            );
          }
        });
      }
    }
    prevPageRef.current = filters.page;
  }, [filters.page, loading, perfMonitor]);

  // Performance monitoring: Track key interactions
  const handleInteraction = (action: string, callback: () => void) => {
    perfMonitor.markInteractionStart(action);
    const startTime = performance.now();
    callback();
    // Use requestAnimationFrame to measure time to next paint
    requestAnimationFrame(() => {
      const duration = performance.now() - startTime;
      perfMonitor.markInteractionEnd(action);
      if (duration > 100) {
        console.warn(
          `[Performance] Interaction ${action} exceeded 100ms: ${duration}ms`
        );
      }
    });
  };

  return (
    <div
      ref={scrollContainerRef}
      data-testid="calls-library"
      className="flex flex-col items-start space-y-6 bg-background min-h-screen"
    >
      {/* Header Section */}
      <div className="space-y-4 self-stretch">
        <div className="flex justify-between items-start self-stretch">
          <div className="flex items-center gap-3">
            <div className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
              {isCSA ? "My Calls" : "Call Library"}
            </div>
            {/* FR3: Read-only indicator for Viewer/Tenant Admin */}
            {isReadOnly && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">
                Read Only
              </span>
            )}
          </div>
          {/* FR2a: Role-based access control - only show upload button for QC and Supervisor */}
          {canUpload && (
            <button
              type="button"
              onClick={() =>
                handleInteraction("upload-button-click", handleUploadClick)
              }
              className="flex px-4 py-2 justify-center items-center gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              aria-label="Upload new audio file"
            >
              <div className="w-4 h-4 relative">
                <svg
                  className="absolute left-[1px] top-[1px]"
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12.667 8C13.0352 8 13.334 8.2988 13.334 8.66699V11.334C13.3339 11.8643 13.123 12.3731 12.748 12.748C12.3731 13.123 11.8643 13.3339 11.334 13.334H2C1.46968 13.3339 0.960933 13.123 0.585938 12.748C0.210942 12.3731 8.60426e-05 11.8643 0 11.334V8.66699C3.54171e-07 8.2988 0.298803 8 0.666992 8C1.03518 8 1.33398 8.2988 1.33398 8.66699V11.334L1.33691 11.3994C1.35204 11.5521 1.41987 11.6953 1.5293 11.8047C1.65424 11.9296 1.82331 11.9999 2 12H11.334C11.5107 11.9999 11.6797 11.9296 11.8047 11.8047C11.9296 11.6797 11.9999 11.5107 12 11.334V8.66699C12 8.2988 12.2988 8 12.667 8ZM6.68262 0.000976562C6.70817 0.00156048 6.73343 0.00528152 6.75879 0.00878906C6.77615 0.0111882 6.79364 0.0119155 6.81055 0.015625C6.83425 0.0208165 6.85676 0.0302827 6.87988 0.0380859C6.93721 0.0574846 6.99188 0.0818601 7.04102 0.115234C7.07529 0.138523 7.10828 0.164924 7.13867 0.195312L10.4717 3.5293C10.7319 3.78966 10.732 4.21138 10.4717 4.47168C10.2114 4.73196 9.78965 4.73188 9.5293 4.47168L7.33398 2.27637V8.66699C7.33398 9.03518 7.03518 9.33398 6.66699 9.33398C6.2988 9.33398 6 9.03518 6 8.66699V2.27637L3.80469 4.47168C3.54432 4.73185 3.12259 4.73197 2.8623 4.47168C2.60203 4.21139 2.60214 3.78966 2.8623 3.5293L6.19531 0.195312L6.24609 0.150391C6.2525 0.145165 6.26005 0.140694 6.2666 0.135742C6.28536 0.121583 6.30497 0.108828 6.3252 0.0966797C6.34156 0.08685 6.35803 0.0776373 6.375 0.0693359C6.39594 0.0590877 6.41735 0.0500396 6.43945 0.0419922C6.45686 0.0356575 6.47441 0.0302271 6.49219 0.0253906C6.51306 0.0197187 6.53404 0.0143845 6.55566 0.0107422C6.57996 0.00662927 6.60437 0.0043408 6.62891 0.00292969C6.64154 0.00221653 6.65418 3.36109e-09 6.66699 0C6.67222 0 6.67742 0.000856946 6.68262 0.000976562Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <div className="font-inter text-sm font-medium leading-6">
                Upload new file
              </div>
            </button>
          )}
        </div>
      </div>

      <UploadModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
        onUpload={handleUpload}
      />

      <StatsCards />

      <FiltersBar />

      {loading ? (
        <div
          data-testid="calls-library-loading"
          aria-live="polite"
          aria-busy="true"
          aria-label="Loading calls"
          className="flex items-center justify-center min-h-[400px] w-full"
        >
          <LoadingSpinner size="lg" />
        </div>
      ) : (() => {
          // Check if there are active filters
          const hasActiveFilters =
            filters.date_from ||
            filters.date_to ||
            filters.agentId ||
            filters.companyId ||
            filters.projectId ||
            (filters.flagged && filters.flagged.length > 0) ||
            filters.transactionId ||
            filters.fileExtension ||
            (filters.scoreMin !== undefined &&
              filters.scoreMax !== undefined) ||
            (canFilterCritical && filters.showCriticalOnly === true); // US27: Include critical filter

          // If filters are active, always show table (table will show "No calls match" message if empty)
          // If no filters and no calls, show empty state
          // If there's an error, always show table to display error message
          const displayCalls = filteredCalls ?? calls;
          return hasActiveFilters || displayCalls.length > 0 || error;
        })() ? (
        // Show table when filters are active, when there are calls, or when there's an error
        <>
          {!error && (
            <div className="text-muted-foreground font-inter text-sm font-normal leading-5">
              Showing{" "}
              {filteredCalls
                ? filteredCalls.length
                : meta?.count ?? calls.length}{" "}
              {filteredCalls
                ? filteredCalls.length === 1
                  ? "record"
                  : "records"
                : meta?.count === 1 ||
                  (meta?.count === undefined && calls.length === 1)
                ? "record"
                : "records"}
            </div>
          )}
          <CallsTable
            filteredCalls={filteredCalls as CallRecord[] | undefined}
            onPlayClick={(call) => {
              // Toggle: if same call is clicked, close player; otherwise switch to new call
              if (playingCall?.callId === call.callId) {
                setPlayingCall(null);
              } else {
                setPlayingCall(call);
              }
            }}
            playingCallId={playingCall?.callId || null}
            isCSA={isCSA}
            error={error}
            onRetry={error ? () => refetch() : undefined}
          />
          {!error && <Pagination />}
        </>
      ) : (
        // Only show empty state when there are no calls AND no filters are active
        <div data-testid="calls-library-empty">
          <EmptyState
            title="No calls found"
            description="No call recordings available at this time."
          />
        </div>
      )}

      {/* Bottom Player Bar */}
      {playingCall && (
        <BottomPlayerBar
          call={playingCall}
          onClose={() => setPlayingCall(null)}
          onTranscriptClick={() => {
            navigate(
              `${ROUTES.CALL_DETAIL(playingCall.callId)}?tab=transcript`
            );
          }}
          onNotesClick={() => {
            // Navigate to call detail with overrides tab (where notes/feedback are)
            navigate(`${ROUTES.CALL_DETAIL(playingCall.callId)}?tab=overrides`);
          }}
        />
      )}
    </div>
  );
}
