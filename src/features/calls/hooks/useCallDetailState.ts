import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useProfileStore } from "@/store/profileStore";
import { useCallStore } from "@/store/useCallStore";
import { calculateScores } from "@/lib/score-calculations";
import { formatDate } from "@/lib/formatters";
import type { Call } from "@/types/call";

export type CallDetailTab = "summary" | "transcript" | "overrides";

export interface UseCallDetailStateReturn {
  // Tab state
  activeTab: CallDetailTab;
  setActiveTab: (tab: CallDetailTab) => void;

  // Call state
  call: Call;
  setCall: (call: Call) => void;

  // Role checks
  isReadOnly: boolean;
  isQC: boolean;
  isSupervisor: boolean;
  isViewer: boolean;
  canSeeCritical: boolean;

  // Score calculations
  aiScore: number;
  finalScore: number;
  confidence: number;
  isOverridden: boolean;

  // Critical status
  hasHighSeverityFlags: boolean;
  effectiveScore: number;
  isCritical: boolean;

  // Call metadata
  date: string;
  reviewDate: string;
  duration: string;
  company: string;
  project: string;
  flagStatus: "Good" | "Warning" | "Critical";

  // Handlers
  handleFeedbackSaved: (updatedCall: Call) => Promise<void>;
  handleScoreOverrideSaved: (updatedCall: Call) => void;

  // Cache invalidation
  invalidateCache: () => void;
}

export function useCallDetailState(
  initialCall: Call
): UseCallDetailStateReturn {
  const [searchParams] = useSearchParams();
  const selectedProfile = useProfileStore((state) => state.selectedProfile);
  const { invalidateCache } = useCallStore();

  // Initialize activeTab from query param if present, otherwise default to "summary"
  const tabParam = searchParams.get("tab");
  const initialTab: CallDetailTab =
    tabParam === "transcript"
      ? "transcript"
      : tabParam === "overrides"
      ? "overrides"
      : "summary";

  const [activeTab, setActiveTab] = useState<CallDetailTab>(initialTab);
  const [call, setCall] = useState<Call>(initialCall);

  // Update call when initialCall changes (e.g., after refetch)
  useEffect(() => {
    setCall(initialCall);
  }, [initialCall]);

  // Role checks
  const isReadOnly = selectedProfile?.id === "csa";
  const isQC = selectedProfile?.id === "qc";
  const isSupervisor = selectedProfile?.id === "supervisor";
  const isViewer = selectedProfile?.id === "viewer";
  // US27: Only QC and Supervisor can see critical emphasis
  const canSeeCritical = isQC || isSupervisor;

  // Redirect CSA users away from overrides tab if selected
  useEffect(() => {
    if (isReadOnly && activeTab === "overrides") {
      setActiveTab("summary");
    }
  }, [isReadOnly, activeTab]);

  // Calculate scores using utility function (separated from UI)
  const scoreCalculations = calculateScores(call);
  const aiScore = scoreCalculations.aiScore;
  const finalScore = scoreCalculations.finalScore;
  const confidence = scoreCalculations.confidence;
  const isOverridden = scoreCalculations.isOverridden;

  // US27: Determine if call is critical (Red flags OR score < 75%)
  const hasHighSeverityFlags =
    call.flags?.some((flag) => flag.severity === "high") ?? false;
  const effectiveScore = finalScore ?? aiScore ?? 100;
  const isCritical = hasHighSeverityFlags || effectiveScore < 75;

  // Handler to update call state at UI level only (no backend refetch)
  // This is for demo purposes - feedback changes are stored in component state only
  const handleFeedbackSaved = useCallback(
    async (updatedCall: Call) => {
      // Update local state immediately for instant UI update
      setCall(updatedCall);
      // Invalidate cache so calls list refreshes when navigating back
      invalidateCache();
      // NOTE: No refetch from backend - changes are UI-only for demo
    },
    [invalidateCache]
  );

  // Callback for when score override is saved
  // Now works locally - no API call, just update local state
  const handleScoreOverrideSaved = useCallback(
    (updatedCall: Call) => {
      setCall(updatedCall);
      // No refetch needed - override is stored locally in component state
      // Invalidate calls list cache so it refreshes when user navigates back
      invalidateCache();
    },
    [invalidateCache]
  );

  // Get call metadata
  const date = formatDate(call.processDate);
  // Use review date if available, otherwise fall back to process date
  const reviewDate = call.qcFeedback?.lastUpdatedAt
    ? formatDate(call.qcFeedback.lastUpdatedAt)
    : date;
  const baseCallDetails = call.baseCallDetails || [];
  const durationDetail = baseCallDetails.find((d) => d.name === "Duration");
  const duration = durationDetail?.value || "N/A";
  const company =
    baseCallDetails.find((d) => d.name === "Company")?.value || "N/A";
  const project =
    baseCallDetails.find((d) => d.name === "Project")?.value || "N/A";

  // Get flag status with null check
  const anomaly = call.anomaly || { flag: "Green" as const, justification: [] };
  const flagStatus =
    anomaly.flag === "Green"
      ? "Good"
      : anomaly.flag === "Yellow"
      ? "Warning"
      : "Critical";

  return {
    activeTab,
    setActiveTab,
    call,
    setCall,
    isReadOnly,
    isQC,
    isSupervisor,
    isViewer,
    canSeeCritical,
    aiScore,
    finalScore,
    confidence,
    isOverridden,
    hasHighSeverityFlags,
    effectiveScore,
    isCritical,
    date,
    reviewDate,
    duration,
    company,
    project,
    flagStatus,
    handleFeedbackSaved,
    handleScoreOverrideSaved,
    invalidateCache,
  };
}

