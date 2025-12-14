import { useState, useEffect, useRef, useCallback } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { useCallDetail } from "../hooks/useCallDetail";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ROUTES } from "@/constants/routes";
import { formatDate } from "@/lib/formatters";
import {
  ChevronLeft,
  Cpu,
  Smile,
  Edit2,
  ThumbsUp,
  FileText,
  Upload,
  X,
  Paperclip,
  Link as LinkIcon,
  Plus,
  MessageSquare,
  History,
  Download,
  FileJson,
  Play,
  Trash2,
} from "lucide-react";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { useProfileStore } from "@/store/profileStore";
import { useCallStore } from "@/store/useCallStore";
import { useQCFeedback } from "../hooks/useQCFeedback";
import { useScoreOverride } from "../hooks/useScoreOverride";
import { calculateScores } from "@/lib/score-calculations";
import { redactPII } from "@/lib/pii-redaction";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AlertTriangle } from "lucide-react";
import type { Call, SentimentAnalysis } from "@/types/call";
import { CoachingRecommendations } from "./CoachingRecommendations";
import { SimulatedPlayback } from "./SimulatedPlayback";

export function CallDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { call, loading, error, requestId, refetch } = useCallDetail(id || "");
  const { invalidateCache } = useCallStore();

  // Initialize activeTab from query param if present, otherwise default to "summary"
  const tabParam = searchParams.get("tab");
  const initialTab: "summary" | "transcript" | "overrides" =
    tabParam === "transcript"
      ? "transcript"
      : tabParam === "overrides"
      ? "overrides"
      : "summary";

  const [activeTab, setActiveTab] = useState<
    "summary" | "transcript" | "overrides"
  >(initialTab);

  if (loading) {
    return (
      <div
        data-testid="call-detail-loading"
        aria-live="polite"
        aria-busy="true"
        aria-label="Loading call details"
        className="flex items-center justify-center min-h-[400px]"
      >
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !call) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card data-testid="call-detail-error">
          <CardContent className="pt-6">
            <div
              role="alert"
              aria-live="assertive"
              aria-atomic="true"
              className="text-destructive mb-4"
            >
              {error || "Call not found"}
            </div>
            <Button asChild>
              <Link to={ROUTES.CALLS}>Back to Calls</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <CallDetailContent
      call={call}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      refetchCall={refetch}
      invalidateCache={invalidateCache}
      requestId={requestId}
    />
  );
}

function CallDetailContent({
  call: initialCall,
  activeTab,
  setActiveTab,
  refetchCall: _refetchCall,
  invalidateCache,
  requestId,
}: {
  call: Call;
  activeTab: "summary" | "transcript" | "overrides";
  setActiveTab: (tab: "summary" | "transcript" | "overrides") => void;
  refetchCall: () => Promise<void>;
  invalidateCache: () => void;
  requestId: string | null;
}) {
  const selectedProfile = useProfileStore((state) => state.selectedProfile);
  const isReadOnly = selectedProfile?.id === "csa";
  const isQC = selectedProfile?.id === "qc";
  const isSupervisor = selectedProfile?.id === "supervisor";
  const isViewer = selectedProfile?.id === "viewer";
  // US27: Only QC and Supervisor can see critical emphasis
  const canSeeCritical = isQC || isSupervisor;

  // Local state to update call after QC feedback save
  const [call, setCall] = useState<Call>(initialCall);

  // Update call when initialCall changes (e.g., after refetch)
  useEffect(() => {
    setCall(initialCall);
  }, [initialCall]);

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

  // Redirect CSA users away from overrides tab if selected
  useEffect(() => {
    if (isReadOnly && activeTab === "overrides") {
      setActiveTab("summary");
    }
  }, [isReadOnly, activeTab, setActiveTab]);

  // FR4: Viewer role access check - hide call details for Viewer
  // Must be after all hooks to avoid conditional hook calls
  if (isViewer) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">
              Call details are not available for your role.
            </p>
            <div className="mt-4 flex justify-center">
              <Button asChild>
                <Link to={ROUTES.CALLS}>Back to Calls</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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

  // Callback for when score override is saved
  // Now works locally - no API call, just update local state
  const handleScoreOverrideSaved = (updatedCall: Call) => {
    setCall(updatedCall);
    // No refetch needed - override is stored locally in component state
    // Invalidate calls list cache so it refreshes when user navigates back
    invalidateCache();
  };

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

  return (
    <div
      data-testid="call-detail"
      className="flex flex-col items-start space-y-6 bg-background min-h-screen w-full"
    >
      {/* Header Section - matching Call Library layout */}
      <div className="space-y-4 self-stretch">
        <div className="flex justify-between items-start self-stretch">
          {/* Back Button - positioned where "Call Library" title is */}
          <Link
            to={ROUTES.CALLS}
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft className="h-4 w-4 opacity-50" />
            <span className="text-sm font-medium text-primary">
              Back to Calls
            </span>
          </Link>
        </div>
      </div>

      {/* Page Title */}
      <div className="flex items-start gap-2.5 w-full flex-wrap">
        <h1 className="text-3xl font-semibold leading-9 text-foreground">
          ID: {call.id || call.callId}
        </h1>
      </div>

      {/* Subtitle */}
      <div className="self-stretch justify-start flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          {/* FR4: Analysis Status Display */}
          <AnalysisStatusBadge processState={call.processState} />
          <span className="text-primary text-base font-normal font-['Inter'] leading-7">
            | Reviewed by {call.qcFeedback?.lastUpdatedBy || "System"} |{" "}
            {reviewDate} |{" "}
          </span>
        </div>
        <span className="text-primary text-base font-normal font-['Inter'] leading-7">
          Powered by AQUA AI Scoring Engine — Results may require human review.
        </span>
      </div>

      {/* US27: Critical Alert Banner (only visible to QC and Supervisor) */}
      {isCritical && canSeeCritical && (
        <Card className="w-full border-destructive bg-destructive/10">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="destructive"
                    className="bg-destructive text-destructive-foreground"
                  >
                    Critical
                  </Badge>
                  <span className="text-destructive font-semibold text-base">
                    Action Required
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  This call has {hasHighSeverityFlags ? "Red flags" : ""}
                  {hasHighSeverityFlags && effectiveScore < 75 ? " and " : ""}
                  {effectiveScore < 75
                    ? `a score below 75% (${effectiveScore.toFixed(0)}%)`
                    : ""}
                  . Immediate review recommended.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Cards Section */}
      <div className="flex gap-5 flex-wrap lg:flex-nowrap w-full">
        {/* Call Details Card */}
        <div className="flex-1 min-w-[300px] flex items-center gap-3 p-6 rounded-md border border-border bg-card shadow-sm">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="text-sm">
              <span className="text-muted-foreground">Agent </span>
              <span className="font-bold text-foreground">
                {call.agentName}
              </span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Date </span>
              <span className="font-bold text-foreground">{date}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Duration </span>
              <span className="font-bold text-foreground">{duration}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Company </span>
              <span className="font-bold text-foreground">{company}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Project </span>
              <span className="font-bold text-foreground">{project}</span>
            </div>
          </div>
        </div>

        {/* Scores Card */}
        <div className="flex-1 flex items-center gap-4 p-6 bg-card rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] outline outline-1 outline-offset-[-1px] outline-border">
          <div className="flex-1 flex justify-start items-start gap-4">
            <div className="flex-1 inline-flex flex-col justify-center items-center">
              <div className="size-6 relative overflow-hidden mb-2">
                {flagStatus === "Good" ? (
                  <div className="w-6 h-6 relative">
                    <svg
                      className="absolute left-0.5 top-0.5"
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM12.293 7.29297C12.6835 6.90248 13.3165 6.90246 13.707 7.29297C14.0975 7.68348 14.0975 8.31652 13.707 8.70703L9.70703 12.707C9.31652 13.0975 8.6835 13.0975 8.29297 12.707L6.29297 10.707C5.90244 10.3165 5.90244 9.68349 6.29297 9.29297C6.6835 8.90248 7.31652 8.90246 7.70703 9.29297L9 10.5859L12.293 7.29297Z"
                        fill="#009951"
                      />
                    </svg>
                  </div>
                ) : flagStatus === "Warning" ? (
                  <div className="w-6 h-6 relative">
                    <svg
                      className="absolute left-0.5 top-0.5"
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM10.0098 13C10.5621 13 11.0098 13.4477 11.0098 14C11.0098 14.5523 10.5621 15 10.0098 15H10C9.44771 15 9 14.5523 9 14C9 13.4477 9.44771 13 10 13H10.0098ZM10 5C10.5523 5 11 5.44772 11 6V10C11 10.5523 10.5523 11 10 11C9.44771 11 9 10.5523 9 10V6C9 5.44772 9.44771 5 10 5Z"
                        fill="#FC8600"
                      />
                    </svg>
                  </div>
                ) : (
                  <div className="w-6 h-6 relative">
                    <svg
                      className="absolute left-0.5 top-0.5"
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM14 9C14.5523 9 15 9.44771 15 10C15 10.5523 14.5523 11 14 11H6C5.44772 11 5 10.5523 5 10C5 9.44771 5.44772 9 6 9H14Z"
                        fill="#EC221F"
                      />
                    </svg>
                  </div>
                )}
              </div>
              <div className="self-stretch text-center justify-start text-primary text-sm font-normal leading-5">
                Flag: {flagStatus}
              </div>
            </div>
            <div className="flex-1 inline-flex flex-col justify-center items-center">
              <div className="self-stretch h-6 text-center justify-start">
                <span className="text-foreground text-xl font-semibold leading-7">
                  {aiScore}{" "}
                </span>
                <span className="text-foreground text-xl font-normal leading-7">
                  ({confidence.toFixed(2)})
                </span>
              </div>
              <div className="self-stretch text-center justify-start text-primary text-sm font-normal leading-5">
                AI Score
              </div>
            </div>
            {isOverridden && (
              <div className="flex-1 inline-flex flex-col justify-center items-center">
                <div className="self-stretch h-6 text-center justify-start text-foreground text-xl font-semibold leading-7">
                  QC_Maria
                </div>
                <div className="self-stretch text-center justify-start text-primary text-sm font-normal leading-5">
                  Override
                </div>
              </div>
            )}
            <div className="flex-1 inline-flex flex-col justify-center items-center">
              <div className="self-stretch inline-flex justify-center items-center gap-2">
                {isOverridden && (
                  <div className="size-6 relative overflow-hidden">
                    <svg
                      className="w-6 h-6"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M8 0C12.4183 0 16 3.58172 16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8C0 3.58172 3.58172 0 8 0Z"
                        fill="#3B82F6"
                      />
                    </svg>
                  </div>
                )}
                <div className="text-center justify-start">
                  <span className="text-foreground text-xl font-semibold leading-7">
                    {finalScore}{" "}
                  </span>
                  {isOverridden && (
                    <span className="text-foreground text-xl font-normal leading-7">
                      ({finalScore > aiScore ? "+" : ""}
                      {finalScore - aiScore})
                    </span>
                  )}
                </div>
              </div>
              <div className="self-stretch text-center justify-start text-primary text-sm font-normal leading-5">
                Final
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Call detail sections"
        className="p-[5px] bg-muted rounded-md inline-flex justify-start items-start"
      >
        <div
          role="tab"
          tabIndex={activeTab === "summary" ? 0 : -1}
          aria-selected={activeTab === "summary"}
          aria-controls="summary-tabpanel"
          id="summary-tab"
          onClick={() => setActiveTab("summary")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveTab("summary");
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setActiveTab("transcript");
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              if (isReadOnly) {
                // Wrap to last tab (Transcript) in read-only mode
                setActiveTab("transcript");
              } else {
                setActiveTab("overrides");
              }
            }
          }}
          data-state={activeTab === "summary" ? "selected" : "unselected"}
          className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            activeTab === "summary" ? "bg-card" : ""
          }`}
        >
          <div
            className={`text-sm font-medium font-['Inter'] leading-5 ${
              activeTab === "summary"
                ? "text-foreground"
                : "text-muted-foreground"
            }`}
          >
            Summary
          </div>
        </div>
        <div
          role="tab"
          tabIndex={activeTab === "transcript" ? 0 : -1}
          aria-selected={activeTab === "transcript"}
          aria-controls="transcript-tabpanel"
          id="transcript-tab"
          onClick={() => setActiveTab("transcript")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveTab("transcript");
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              if (isReadOnly) {
                // Wrap to first tab (Summary) in read-only mode
                setActiveTab("summary");
              } else {
                setActiveTab("overrides");
              }
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              setActiveTab("summary");
            }
          }}
          data-state={activeTab === "transcript" ? "selected" : "unselected"}
          className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            activeTab === "transcript" ? "bg-card" : ""
          }`}
        >
          <div
            className={`text-sm font-medium font-['Inter'] leading-5 ${
              activeTab === "transcript"
                ? "text-foreground"
                : "text-muted-foreground"
            }`}
          >
            Transcript
          </div>
        </div>
        {!isReadOnly && (
          <div
            role="tab"
            tabIndex={activeTab === "overrides" ? 0 : -1}
            aria-selected={activeTab === "overrides"}
            aria-controls="overrides-tabpanel"
            id="overrides-tab"
            onClick={() => setActiveTab("overrides")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveTab("overrides");
              } else if (e.key === "ArrowRight") {
                e.preventDefault();
                setActiveTab("summary");
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setActiveTab("transcript");
              }
            }}
            data-state={activeTab === "overrides" ? "selected" : "unselected"}
            className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
              activeTab === "overrides" ? "bg-card" : ""
            }`}
          >
            <div
              className={`text-sm font-medium font-['Inter'] leading-5 ${
                activeTab === "overrides"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Overrides
            </div>
          </div>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="w-full">
        {activeTab === "summary" && (
          <SummaryTab
            call={call}
            aiScore={aiScore}
            finalScore={finalScore}
            confidence={confidence}
          />
        )}
        {activeTab === "transcript" && (
          <div className="flex flex-col gap-4 w-full">
            {/* Audio Player - right below transcript tab */}
            <AudioPlayer
              audioUrl={call.audio}
              callId={call.callId || call.id}
            />
            <TranscriptTab call={call} isReadOnly={isReadOnly} />
          </div>
        )}
        {!isReadOnly && activeTab === "overrides" && (
          <OverridesTab
            call={call}
            isQC={isQC}
            isReadOnly={isReadOnly}
            aiScore={aiScore}
            finalScore={finalScore}
            onFeedbackSaved={handleFeedbackSaved}
            onScoreOverrideSaved={handleScoreOverrideSaved}
          />
        )}
      </div>

      {/* Request ID Footer */}
      {requestId && (
        <div
          className="mt-6 pt-4 border-t text-xs text-muted-foreground"
          data-testid="call-detail-request-id"
        >
          <span className="font-medium">Request ID:</span>{" "}
          <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
            {requestId}
          </code>
        </div>
      )}
    </div>
  );
}

function SummaryTab({
  call,
  aiScore,
  finalScore,
  confidence,
}: {
  call: Call;
  aiScore: number;
  finalScore: number;
  confidence: number;
}) {
  const sentimentSummary = call.sentimentAnalisys?.summary || "";
  const sentimentData = call.sentimentAnalisys?.sentiment || [];
  const hasSummary = sentimentSummary.length > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full">
      {/* Left Column */}
      <div className="flex flex-col gap-4 sm:gap-5 w-full min-w-0">
        {/* AI Summary Card */}
        <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
            <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
              AI Summary
            </h2>
          </div>
          <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7">
            {hasSummary ? (
              <>
                <p className="mb-3 sm:mb-4 break-words">
                  {redactPII(sentimentSummary)}
                </p>
                <p className="mb-1 font-medium">Immediate Summarization:</p>
                <ul className="space-y-0.5 text-sm sm:text-base">
                  <li>• Topic: {call.audioName || "N/A"}</li>
                  <li>• Resolution: ✅ Completed</li>
                  <li>• Tone: Positive and reassuring</li>
                  <li>• Escalation: No</li>
                  <li>• Duration impact: Normal</li>
                </ul>
              </>
            ) : (
              <p className="text-muted-foreground">Summary not available</p>
            )}
          </div>
        </div>

        {/* AI Scoring Breakdown Card */}
        <AIScoringBreakdown
          call={call}
          aiScore={aiScore}
          finalScore={finalScore}
          confidence={confidence}
        />
      </div>

      {/* Right Column */}
      <div className="flex flex-col gap-4 sm:gap-5 w-full min-w-0">
        {/* Customer Sentiment Overview Card */}
        <CustomerSentimentOverview call={call} sentimentData={sentimentData} />

        {/* Detected Anomalies Card */}
        <DetectedAnomalies call={call} />

        {/* Related Context Card */}
        <RelatedContext call={call} />
      </div>
    </div>
  );
}

function QCFeedbackEditor({
  call: callProp,
  isQC,
  isReadOnly,
  onFeedbackSaved,
}: {
  call: Call;
  isQC: boolean;
  isReadOnly: boolean;
  onFeedbackSaved: (updatedCall: Call) => Promise<void>;
}) {
  const {
    saveFeedback,
    loading: saving,
    error: saveError,
    isEndpointAvailable,
  } = useQCFeedback();
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  // Use local state for call to allow immediate updates before parent prop changes
  const [call, setCall] = useState<Call>(callProp);

  const [isEditing, setIsEditing] = useState(false);
  const [summary, setSummary] = useState(call.qcFeedback?.summary || "");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingSummary] = useState("");
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
  const successMessageTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Define canEdit before it's used in useEffect
  const canEdit = isQC && !isReadOnly;

  // Update local call state when prop changes (e.g., after refetch)
  // This ensures the component stays in sync with the parent after refetch
  useEffect(() => {
    setCall(callProp);
  }, [callProp]);

  // Update summary and tags when call prop changes (e.g., after refetch)
  // NOTE: Do NOT update isEditing here - let the explicit handlers control it
  useEffect(() => {
    const newSummary = call.qcFeedback?.summary || "";
    setSummary(newSummary);
    // Update tags when call changes
    const newTags = (call.qcFeedback as { tags?: string[] })?.tags || [];
    setSelectedTags(newTags);
  }, [call.qcFeedback]);

  // New state for tags, attachments, and links
  // Initialize tags from saved feedback if available (stored in component state for now)
  const [selectedTags, setSelectedTags] = useState<string[]>(
    (call.qcFeedback as { tags?: string[] })?.tags || []
  );
  const [attachedFiles, setAttachedFiles] = useState<
    Array<{ id: string; name: string; type: "file" | "link" }>
  >([]);
  const [linkUrl, setLinkUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hasExistingFeedback = !!(
    call.qcFeedback &&
    call.qcFeedback.summary &&
    call.qcFeedback.summary.trim().length > 0
  );

  // Get saved tags from feedback (stored in component state, will be persisted when saving)
  const savedTags =
    (call.qcFeedback as { tags?: string[] })?.tags || selectedTags;

  const availableTags = [
    "Coaching",
    "Empathy",
    "Compliance",
    "Tone",
    "Resolution",
    "Listening skills",
    "Product knowledge",
  ];

  // Cleanup timeout on unmount or when successMessage changes
  useEffect(() => {
    if (successMessage) {
      // Clear any existing timeout
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
      }
      // Set new timeout
      successMessageTimeoutRef.current = setTimeout(() => {
        setSuccessMessage(null);
        successMessageTimeoutRef.current = null;
      }, 3000);
    }

    // Cleanup function
    return () => {
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
        successMessageTimeoutRef.current = null;
      }
    };
  }, [successMessage]);

  // Hide editor if endpoint is not available (per AC requirement)
  if (!isEndpointAvailable) {
    return null;
  }

  const handleEdit = () => {
    setSummary(call.qcFeedback?.summary || "");
    // Restore saved tags when editing
    const savedTags = (call.qcFeedback as { tags?: string[] })?.tags || [];
    setSelectedTags(savedTags);
    setIsEditing(true);
    setError(null);
    setSuccessMessage(null);
    setHasAttemptedSave(false);
  };

  const handleClear = () => {
    setSummary("");
    setSelectedTags([]);
    setAttachedFiles([]);
    setLinkUrl("");
    setError(null);
    setSuccessMessage(null);
    setHasAttemptedSave(false);
    // Clear any existing feedback state to hide metadata
    setIsEditing(true); // Keep in edit mode but with cleared data
  };

  const handleDeleteFeedback = () => {
    // Delete at UI level only - no confirmation dialog for instant feedback
    setError(null);
    setSuccessMessage(null);

    // Create updated call with empty feedback
    const updatedCall: Call = {
      ...call,
      qcFeedback: undefined, // Remove feedback entirely
    };

    // Clear local state immediately
    setSummary("");
    setSelectedTags([]);

    // Show the form to add new feedback IMMEDIATELY
    setIsEditing(true);

    // Update local call state immediately for instant UI update
    setCall(updatedCall);

    // Update parent component state (UI level only)
    onFeedbackSaved(updatedCall);

    setSuccessMessage("Feedback deleted successfully");
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    // TODO: Implement custom tag input
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    const newFiles = Array.from(files).map((file) => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: "file" as const,
    }));
    setAttachedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileUpload(e.target.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const handleAddLink = () => {
    if (linkUrl.trim()) {
      setAttachedFiles((prev) => [
        ...prev,
        {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: linkUrl.trim(),
          type: "link",
        },
      ]);
      setLinkUrl("");
    }
  };

  const handleSaveClick = () => {
    const trimmedSummary = summary.trim();
    if (!trimmedSummary) {
      setError("Summary is required");
      return;
    }
    if (trimmedSummary.length > 2000) {
      setError("Summary must be 2000 characters or less");
      return;
    }

    // Clear any previous errors
    setError(null);
    setSuccessMessage(null);

    // Save at UI level only (no backend call)
    const updatedCall: Call = {
      ...call,
      qcFeedback: {
        summary: trimmedSummary,
        lastUpdatedBy: selectedProfile?.label || "QC Analyst",
        lastUpdatedAt: new Date().toISOString(),
        tags: selectedTags,
      } as Call["qcFeedback"] & { tags?: string[] },
    };

    // Switch to read-only view IMMEDIATELY
    setIsEditing(false);

    // Update local call state immediately for instant UI update
    setCall(updatedCall);

    // Show success message immediately
    setSuccessMessage("QC feedback saved successfully");

    // Update parent component state (UI level only)
    onFeedbackSaved(updatedCall);
  };

  const handleShareWithAgent = () => {
    // TODO: Implement share with agent functionality
  };

  const formatTimestamp = (date: string | Date | undefined): string => {
    if (!date) {
      const now = new Date();
      return formatDate(now.toISOString())
        .replace(",", " –")
        .replace(" AM", "")
        .replace(" PM", "")
        .trim();
    }
    return formatDate(date)
      .replace(",", " –")
      .replace(" AM", "")
      .replace(" PM", "")
      .trim();
  };

  const handleConfirmSave = async () => {
    setShowConfirmDialog(false);
    setError(null);
    setSuccessMessage(null);
    setHasAttemptedSave(true);

    try {
      const result = await saveFeedback(call.callId || call.id, pendingSummary);

      // Update call with new feedback and tags
      const updatedCall: Call = {
        ...call,
        qcFeedback: {
          summary: result.summary,
          lastUpdatedBy: result.savedBy,
          lastUpdatedAt: result.savedAt,
          tags: selectedTags, // Store tags in qcFeedback
        } as Call["qcFeedback"] & { tags?: string[] },
      };

      // Switch to read-only view IMMEDIATELY (before anything else)
      // This makes the form disappear and show the saved feedback right away
      setIsEditing(false);

      // Update local call state immediately for instant UI update
      setCall(updatedCall);

      // Show success message immediately
      setSuccessMessage("QC feedback saved successfully");
      // Clear error state on success
      setError(null);
      setHasAttemptedSave(false);

      // Call the callback to update parent component and trigger refetch in background
      // Don't await - let it run in background to avoid blocking UI
      onFeedbackSaved(updatedCall);
    } catch (err) {
      // Check if endpoint became unavailable - hide editor silently
      if (!isEndpointAvailable) {
        // Don't show error, just hide the editor
        setIsEditing(false);
        return;
      }

      // Extract error message from the caught error
      let errorMessage = "Failed to save QC feedback";
      let errorCode: string | undefined;

      if (err instanceof Error) {
        errorMessage = err.message || errorMessage;
        // Check if error has code property (from handleApiError)
        errorCode = (err as { code?: string }).code;
      } else if (typeof err === "object" && err !== null) {
        if ("message" in err) {
          errorMessage = String(err.message) || errorMessage;
        }
        if ("code" in err) {
          errorCode = String(err.code);
        }
      }

      // Check if this is a WriteNotSupportedError - don't show error, just hide editor
      if (
        errorCode === "WRITE_NOT_SUPPORTED" ||
        errorMessage.includes("not available") ||
        errorMessage.includes("not supported") ||
        errorMessage.includes("QC feedback saving is not available")
      ) {
        setIsEditing(false);
        return;
      }

      // Only set error if we have a meaningful message that's not about availability
      if (errorMessage && errorMessage !== "Failed to save QC feedback") {
        setError(errorMessage);
      } else {
        // Fallback to hook's error state if available
        setError(saveError || errorMessage);
      }
    }
  };

  // Read-only view for non-QC roles or when not editing and feedback exists
  if (!canEdit) {
    // Non-QC users: show read-only view if feedback exists, otherwise nothing
    if (!hasExistingFeedback) {
      return null; // Don't show anything if no feedback and can't edit
    }
    return (
      <div className="p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-4">
          <ThumbsUp className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px]">
            Feedback & Coaching
          </h2>
        </div>
        <div className="text-base text-primary leading-7 whitespace-pre-wrap">
          {redactPII(call.qcFeedback?.summary || "")}
        </div>

        {/* Display saved tags */}
        {savedTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {savedTags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-blue-500 text-white text-xs font-medium rounded-xl"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {call.qcFeedback?.lastUpdatedBy && (
          <div className="mt-4 text-sm text-muted-foreground">
            Last updated by {call.qcFeedback.lastUpdatedBy}
            {call.qcFeedback.lastUpdatedAt && (
              <> on {formatDate(call.qcFeedback.lastUpdatedAt)}</>
            )}
          </div>
        )}
        {canEdit && (
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="text-sm"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Feedback
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteFeedback}
              className="text-sm text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Feedback
            </Button>
          </div>
        )}
      </div>
    );
  }

  // For QC users: if we have existing feedback and not editing, show read-only view
  if (canEdit && hasExistingFeedback && !isEditing) {
    return (
      <div className="p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-4">
          <ThumbsUp className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px]">
            Feedback & Coaching
          </h2>
        </div>
        <div className="text-base text-primary leading-7 whitespace-pre-wrap">
          {redactPII(call.qcFeedback?.summary || "")}
        </div>

        {/* Display saved tags */}
        {savedTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {savedTags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-blue-500 text-white text-xs font-medium rounded-xl"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {call.qcFeedback?.lastUpdatedBy && (
          <div className="mt-4 text-sm text-muted-foreground">
            Last updated by {call.qcFeedback.lastUpdatedBy}
            {call.qcFeedback.lastUpdatedAt && (
              <> on {formatDate(call.qcFeedback.lastUpdatedAt)}</>
            )}
          </div>
        )}
        {canEdit && (
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="text-sm"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Feedback
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteFeedback}
              className="text-sm text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Feedback
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Editable form for QC role (when no feedback exists OR when editing)
  return (
    <>
      <div className="p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 relative overflow-hidden">
            <ThumbsUp className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-primary leading-7">
            Feedback & Coaching
          </h2>
        </div>

        {error && error.trim() && hasAttemptedSave && (
          <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="w-full p-3 rounded-md bg-destructive/10 border border-destructive/20"
          >
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="w-full p-3 rounded-md bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800"
          >
            <p className="text-sm text-green-800 dark:text-green-200">
              {successMessage}
            </p>
          </div>
        )}

        <div
          className="w-full flex flex-col justify-start items-start gap-1.5"
          aria-busy={saving}
        >
          <div className="w-full flex flex-col justify-start items-start gap-2">
            <label
              htmlFor="qc-feedback-textarea"
              className="text-sm font-medium text-foreground leading-4"
            >
              Write your feedback for this call
            </label>
            <Textarea
              id="qc-feedback-textarea"
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                setError(null);
              }}
              placeholder="Describe the agent's strengths, areas for improvement, or coaching notes…"
              className="w-full h-20 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-border resize-none"
              maxLength={2000}
              disabled={saving}
            />
          </div>
        </div>

        {/* Tags Section */}
        <div className="w-full flex flex-col justify-start items-start gap-2">
          <div className="flex items-center gap-2">
            <div className="text-sm font-bold text-primary leading-5">Tags</div>
          </div>
          <div className="w-full inline-flex justify-start items-start gap-2 flex-wrap">
            {availableTags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`px-2 py-1 rounded-xl flex justify-center items-center gap-1 transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "rounded-xl outline outline-1 outline-offset-[-1px] outline-primary/30 text-primary hover:bg-primary/5"
                  }`}
                >
                  <span
                    className={`text-xs font-medium leading-3 ${
                      isSelected ? "text-primary-foreground" : "text-primary"
                    }`}
                  >
                    {tag}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-full inline-flex justify-start items-start gap-2">
            <button
              type="button"
              onClick={handleAddCustomTag}
              className="pl-1 pr-2 py-1 rounded-xl outline outline-1 outline-offset-[-1px] outline-primary flex justify-center items-center gap-1 hover:bg-primary/5"
            >
              <Plus className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-primary leading-3">
                Add Custom Tag
              </span>
            </button>
          </div>
        </div>

        {/* Attachments Section */}
        <div className="w-full flex flex-col justify-start items-start gap-2">
          <div className="flex items-center gap-2">
            <div className="text-sm font-bold text-primary leading-5">
              Attachments
            </div>
          </div>

          {/* File Upload Area */}
          <div
            className={`w-full h-40 outline outline-2 outline-offset-[-2px] ${
              isDragging ? "outline-primary bg-primary/5" : "outline-border"
            } flex flex-col justify-center items-center gap-3 cursor-pointer transition-colors`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-12 h-12 p-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-border flex justify-center items-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-primary leading-5">
                Upload Files
              </p>
              <p className="text-sm font-normal text-primary leading-5">
                Drag and Drop or click to upload
              </p>
            </div>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileInputChange}
            className="hidden"
            disabled={saving}
          />

          {/* Add Link Input */}
          <div className="w-full flex flex-col justify-start items-start gap-1">
            <div className="flex items-center gap-2">
              <div className="text-sm font-medium text-primary leading-5">
                Add Link
              </div>
            </div>
            <div className="w-full h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex justify-start items-center gap-2.5">
              <Input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddLink();
                  }
                }}
                placeholder="Enter an URL..."
                className="flex-1 border-0 bg-transparent text-sm font-normal text-muted-foreground leading-5 focus-visible:ring-0 focus-visible:ring-offset-0"
                disabled={saving}
              />
            </div>
          </div>

          {/* Existing Attachments */}
          {attachedFiles.length > 0 && (
            <div className="w-full flex flex-col justify-start items-start">
              {attachedFiles.map((file) => (
                <div
                  key={file.id}
                  className="w-full inline-flex justify-start items-center gap-2"
                >
                  {file.type === "file" ? (
                    <Paperclip className="w-6 h-6 text-primary" />
                  ) : (
                    <LinkIcon className="w-6 h-6 text-primary" />
                  )}
                  <span className="text-base font-bold text-primary leading-7">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(file.id)}
                    className="w-6 h-6 flex items-center justify-center hover:bg-destructive/10 rounded"
                    disabled={saving}
                  >
                    <X className="w-4 h-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Metadata - Only show if feedback exists and current summary matches saved (not cleared) */}
        {hasExistingFeedback &&
          call.qcFeedback &&
          call.qcFeedback.summary &&
          summary.trim() !== "" &&
          summary.trim() === call.qcFeedback.summary.trim() && (
            <div className="w-full">
              <span className="text-base font-bold text-primary leading-7">
                Added by:
              </span>
              <span className="text-base font-normal text-primary leading-7">
                {" "}
                {call.qcFeedback.lastUpdatedBy ||
                  selectedProfile?.label ||
                  "TL_Jorge"}
              </span>
              <br />
              <span className="text-base font-bold text-primary leading-7">
                Timestamp:
              </span>
              <span className="text-base font-normal text-primary leading-7">
                {" "}
                {formatTimestamp(call.qcFeedback.lastUpdatedAt ?? undefined)}
              </span>
            </div>
          )}

        {/* Action Buttons */}
        <div className="w-full inline-flex justify-end items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClear}
            disabled={saving}
            className="px-4 py-2 bg-card rounded-md outline outline-1 outline-offset-[-1px] outline-border"
          >
            <span className="text-sm font-medium text-foreground leading-6">
              Clear
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleShareWithAgent}
            disabled={saving}
            className="px-4 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary"
          >
            <span className="text-sm font-medium text-primary leading-6">
              Share with Agent
            </span>
          </Button>
          <Button
            type="button"
            onClick={handleSaveClick}
            disabled={saving || !summary.trim()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            {saving ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                <span className="text-sm font-medium leading-6">Saving...</span>
              </>
            ) : (
              <span className="text-sm font-medium leading-6">
                Save Feedback
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Save QC Feedback</DialogTitle>
            <DialogDescription>
              Are you sure you want to save this QC feedback? This will be
              visible to all roles after the page reloads.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="p-3 rounded-md bg-muted border border-border">
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {redactPII(pendingSummary)}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmSave} disabled={saving}>
              {saving ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Saving...
                </>
              ) : (
                "Save Feedback"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AIScoringBreakdown({
  call,
  aiScore,
  finalScore,
  confidence,
}: {
  call: Call;
  aiScore: number;
  finalScore: number;
  confidence: number;
}) {
  // Calculate group scores with null checks
  const scoreCard = call.scoreCard || { groups: [] };
  const groups = scoreCard.groups || [];

  if (groups.length === 0) {
    return (
      <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
            AI Scoring Breakdown
          </h2>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">
          Score data not available
        </p>
      </div>
    );
  }

  const groupScores = groups.map((group) => {
    const questions = group.questions || [];
    const groupScore = questions.reduce((sum, q) => sum + q.score, 0);
    const groupMax = questions.reduce((sum, q) => sum + q.maxPoint, 0);
    const percentage =
      groupMax > 0 ? Math.round((groupScore / groupMax) * 100) : 0;
    // Estimate weight (this would ideally come from API)
    const weight = group.groupName?.includes("Opening")
      ? 10
      : group.groupName?.includes("Closing")
      ? 40
      : 25;
    return {
      name: group.groupName || "Unknown",
      aiScore: percentage,
      weight,
      finalScore: percentage, // TODO: Get from override
    };
  });

  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
          AI Scoring Breakdown
        </h2>
      </div>

      {/* Table - Responsive: scroll horizontally on mobile, full table on larger screens */}
      <div className="overflow-x-auto -mx-4 sm:mx-0 mb-4">
        <div className="inline-block min-w-full px-4 sm:px-0">
          <div className="grid grid-cols-4 gap-0 min-w-[600px] sm:min-w-0">
            {/* Headers */}
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                Group
              </p>
            </div>
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                AI
              </p>
            </div>
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                Weight
              </p>
            </div>
            <div className="p-2 sm:p-3 border-b border-border">
              <p className="text-xs sm:text-sm font-bold text-muted-foreground">
                Final (%)
              </p>
            </div>

            {/* Rows */}
            {groupScores.map((group, idx) => {
              const isGood = group.finalScore >= 80;
              const isWarning = group.finalScore >= 65 && group.finalScore < 80;
              const barColor = isGood
                ? "bg-emerald-500"
                : isWarning
                ? "bg-amber-400"
                : "bg-red-500";

              return (
                <div key={idx} className="contents">
                  <div className="p-2 sm:p-3 border-b border-border">
                    <p className="text-xs sm:text-sm text-primary break-words">
                      {group.name}
                    </p>
                  </div>
                  <div className="p-2 sm:p-3 border-b border-border">
                    <p className="text-xs sm:text-sm text-foreground">
                      {group.aiScore}
                    </p>
                  </div>
                  <div className="p-2 sm:p-3 border-b border-border">
                    <p className="text-xs sm:text-sm text-foreground">
                      {group.weight}%
                    </p>
                  </div>
                  <div className="p-2 sm:p-3 border-b border-border">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="flex-1 h-3 sm:h-4 rounded-full bg-muted relative overflow-hidden min-w-[60px]">
                        <div
                          className={`absolute left-0 top-0 h-full rounded-l-full ${barColor}`}
                          style={{ width: `${group.finalScore}%` }}
                        ></div>
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-muted-foreground whitespace-nowrap">
                        {group.finalScore}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7 space-y-1">
        <p className="break-words">
          Overall AI Score: {aiScore} Final Score: {finalScore} ✅
        </p>
        <p>AI Confidence Average: {confidence.toFixed(2)}</p>
        <p className="font-bold">Agent's empathy +6% above team average</p>
      </div>
    </div>
  );
}

function CustomerSentimentOverview({
  call: _call,
  sentimentData,
}: {
  call: Call;
  sentimentData: SentimentAnalysis[];
}) {
  if (!sentimentData || sentimentData.length === 0) {
    return (
      <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <Smile className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
            Customer Sentiment Overview
          </h2>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">
          Sentiment data not available
        </p>
      </div>
    );
  }

  // Mock sentiment timeline data - would come from API
  const sentimentTimeline = [
    { time: 0, type: "sad" as const },
    { time: 2, type: "calm" as const },
    { time: 4, type: "upset" as const },
    { time: 6, type: "calm" as const },
    { time: 8, type: "happy" as const },
    { time: 12, type: "grateful" as const },
  ];

  const sentimentDistribution = [
    { label: "Sad", percentage: 14.3, color: "bg-orange-500" },
    { label: "Upset", percentage: 14.3, color: "bg-red-600" },
    { label: "Calm", percentage: 28.6, color: "bg-stone-400" },
    { label: "Happy", percentage: 28.6, color: "bg-emerald-500" },
    { label: "", percentage: 14.3, color: "bg-teal-400" },
  ];

  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <Smile className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
          Customer Sentiment Overview
        </h2>
      </div>

      {/* Sentiment Scale */}
      <div className="relative h-[52px] mb-4 sm:mb-6 overflow-x-auto">
        <svg
          className="absolute left-5 top-3 w-[calc(100%-40px)] h-px"
          viewBox="0 0 639 1"
        >
          <line
            x1="0"
            y1="0.5"
            x2="639"
            y2="0.5"
            stroke="currentColor"
            className="text-muted-foreground"
            strokeWidth="1"
          />
        </svg>

        <div className="flex justify-between items-start absolute left-0 top-0 w-full">
          {sentimentTimeline.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 w-6">
              <SentimentIcon type={item.type} />
              <span className="text-sm text-foreground">{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sentiment Bar Chart */}
      <div className="flex h-4 sm:h-5 rounded-full overflow-hidden mb-4 sm:mb-6">
        {sentimentDistribution.map((item, idx) => (
          <div
            key={idx}
            className={item.color}
            style={{ width: `${item.percentage}%` }}
          ></div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 sm:gap-y-3 px-1 mb-4 sm:mb-6">
        {sentimentDistribution.map((item, idx) => (
          <SentimentLegend
            key={idx}
            color={item.color.replace("bg-", "")}
            label={
              item.label
                ? `${item.label} ${item.percentage}%`
                : `${item.percentage}%`
            }
          />
        ))}
      </div>

      {/* Summary */}
      <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7 space-y-1">
        <p>
          <span className="font-bold">Overall:</span> Positive
        </p>
        <p className="break-words">
          <span className="font-bold">Trend:</span> Neutral → Positive
          (Recovered)
        </p>
        <p>
          <span className="font-bold">Customer emotion:</span> mild frustration
          early, satisfaction at close
        </p>
        <p>
          <span className="font-bold">Agent tone:</span> calm and confident
        </p>
      </div>
    </div>
  );
}

function DetectedAnomalies({ call }: { call: Call }) {
  // Use flags with codes if available, otherwise fall back to anomaly justification
  const flags = call.flags || [];
  const anomaly = call.anomaly || { flag: "Green" as const, justification: [] };

  let flagItems: Array<{
    code: string;
    description: string;
    severity: "high" | "medium" | "low";
  }> = [];

  if (flags.length > 0) {
    // Use flags from BFF (with codes)
    flagItems = flags.map((flag) => ({
      code: flag.code,
      description: redactPII(flag.description),
      severity: flag.severity,
    }));
  } else if (anomaly.justification && anomaly.justification.length > 0) {
    // Fall back to anomaly justification (without codes)
    const severity =
      anomaly.flag === "Red"
        ? "high"
        : anomaly.flag === "Yellow"
        ? "medium"
        : "low";
    flagItems = anomaly.justification.map((j, idx) => ({
      code: `FLAG_${idx + 1}`,
      description: redactPII(j),
      severity,
    }));
  }

  if (flagItems.length === 0) {
    return (
      <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px] mb-3 sm:mb-4">
          Detected Anomalies
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          No flags detected
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px] mb-3 sm:mb-4">
        Detected Anomalies
      </h2>
      <div className="flex flex-col gap-2">
        {flagItems.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 flex-wrap">
            <span className="text-sm sm:text-base text-primary break-words">
              <span className="font-semibold">{item.code}</span> -{" "}
              {item.description}
            </span>
            <AnomalyBadge
              type={item.severity === "high" ? "critical" : "moderate"}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function RelatedContext({ call: _call }: { call: Call }) {
  return (
    <div className="p-4 sm:p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex justify-between items-center mb-3 sm:mb-4 flex-wrap gap-3">
        <h2 className="text-lg sm:text-xl font-semibold text-primary leading-6 sm:leading-7 tracking-[-0.1px]">
          Related Context
        </h2>
        <Button variant="outline" className="text-xs sm:text-sm">
          View Agent Scorecard
        </Button>
      </div>
      <div className="text-sm sm:text-base text-primary leading-6 sm:leading-7 mb-3 sm:mb-4 space-y-1">
        <p className="break-words">
          •{" "}
          <span className="font-bold">
            Agent's average final score this week:
          </span>{" "}
          84.3
        </p>
        <p>
          • <span className="font-bold">Team average:</span> 81.5
        </p>
        <p className="break-words">
          • <span className="font-bold">Category at risk:</span> Resolution (-6%
          vs avg)
        </p>
        <p>• 3 similar calls flagged this week.</p>
      </div>
      <div className="flex items-center gap-3 sm:gap-4 p-2 sm:p-3 rounded-lg bg-primary/10 flex-wrap">
        <p className="text-base text-primary">
          <span className="font-bold">Agent Trend (last 7 days):</span> 78 → 84
          → 85
        </p>
        <div className="flex items-center gap-1 px-2 py-0.5 rounded-md border border-border bg-background">
          <svg
            className="w-4 h-4"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 11.3333L6 7.33329L8.66667 9.99996L14 4.66663" />
            <path d="M9.3335 4.66663H14.0002V9.33329" />
          </svg>
          <span className="text-xs font-semibold text-foreground">+12.5%</span>
        </div>
      </div>
    </div>
  );
}

function TranscriptTab({
  call,
  isReadOnly = false,
}: {
  call: Call;
  isReadOnly?: boolean;
}) {
  const [transcriptTab, setTranscriptTab] = useState<"diarized" | "raw">(
    "diarized"
  );
  const [showPlayback, setShowPlayback] = useState(false);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number | null>(
    null
  );

  // Reset active segment when hiding playback or switching tabs
  useEffect(() => {
    if (!showPlayback || transcriptTab !== "diarized") {
      setActiveSegmentIndex(null);
    }
  }, [showPlayback, transcriptTab]);
  const transcription = call.transcription || {
    transcriptionText: "",
    diarization: [],
  };
  const diarization = transcription.diarization || [];
  const rawText = transcription.transcriptionText || "";

  // Map sentiment from API format to display format (lowercase for local SentimentIcon)
  const getSentimentType = (
    sentiment: string
  ): "happy" | "sad" | "calm" | "grateful" | "upset" => {
    const normalized = sentiment.toLowerCase();
    if (normalized === "positive" || normalized === "happy") return "happy";
    if (normalized === "negative" || normalized === "sad") return "sad";
    if (normalized === "neutral" || normalized === "calm") return "calm";
    if (normalized === "upset") return "upset";
    if (normalized === "grateful") return "grateful";
    return "calm"; // default
  };

  // Map sentiment to display label (capitalized)
  const getSentimentLabel = (sentiment: string): string => {
    const normalized = sentiment.toLowerCase();
    if (normalized === "positive" || normalized === "happy") return "Happy";
    if (normalized === "negative" || normalized === "sad") return "Sad";
    if (normalized === "neutral" || normalized === "calm") return "Calm";
    if (normalized === "upset") return "Upset";
    if (normalized === "grateful") return "Grateful";
    return "Calm"; // default
  };

  const handleDownloadJson = () => {
    if (diarization.length === 0) {
      return;
    }

    // Prepare JSON data with metadata
    const jsonData = {
      callId: call.callId || call.id,
      agentName: call.agentName,
      exportDate: new Date().toISOString(),
      diarization: diarization.map((turn) => ({
        turnIndex: turn.turnIndex,
        speaker: turn.speaker,
        text: turn.text,
        sentiment: turn.sentiment,
      })),
    };

    // Create blob and download
    const jsonString = JSON.stringify(jsonData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `diarization_${call.callId || call.id}_${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    if (diarization.length === 0) {
      return;
    }

    // CSV header
    const headers = ["Turn Index", "Speaker", "Text", "Sentiment"];

    // CSV rows - escape text that contains commas, quotes, or newlines
    const escapeCsvField = (field: string | number): string => {
      const str = String(field);
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvRows = [
      headers.join(","),
      ...diarization.map((turn) =>
        [
          escapeCsvField(turn.turnIndex ?? ""),
          escapeCsvField(turn.speaker),
          escapeCsvField(turn.text),
          escapeCsvField(turn.sentiment || "Neutral"),
        ].join(",")
      ),
    ];

    const csvString = csvRows.join("\n");

    // Create blob and download
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `diarization_${call.callId || call.id}_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full">
      {/* Left Column */}
      <div className="flex flex-col gap-5 w-full">
        <div className="p-6 rounded-lg border border-primary/30 bg-card flex flex-col gap-4 w-full">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Transcript view options"
            className="p-[5px] bg-muted rounded-md inline-flex justify-start items-start w-fit mb-4"
          >
            <div
              role="tab"
              tabIndex={transcriptTab === "diarized" ? 0 : -1}
              aria-selected={transcriptTab === "diarized"}
              aria-controls="diarized-transcript-panel"
              id="diarized-transcript-tab"
              onClick={() => setTranscriptTab("diarized")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setTranscriptTab("diarized");
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setTranscriptTab("raw");
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setTranscriptTab("raw");
                }
              }}
              data-state={
                transcriptTab === "diarized" ? "selected" : "unselected"
              }
              className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                transcriptTab === "diarized" ? "bg-card" : ""
              }`}
            >
              <div
                className={`text-sm font-medium font-['Inter'] leading-5 ${
                  transcriptTab === "diarized"
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Diarized
              </div>
            </div>
            <div
              role="tab"
              tabIndex={transcriptTab === "raw" ? 0 : -1}
              aria-selected={transcriptTab === "raw"}
              aria-controls="raw-transcript-panel"
              id="raw-transcript-tab"
              onClick={() => setTranscriptTab("raw")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setTranscriptTab("raw");
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setTranscriptTab("diarized");
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setTranscriptTab("diarized");
                }
              }}
              data-state={transcriptTab === "raw" ? "selected" : "unselected"}
              className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                transcriptTab === "raw" ? "bg-card" : ""
              }`}
            >
              <div
                className={`text-sm font-medium font-['Inter'] leading-5 ${
                  transcriptTab === "raw"
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Raw
              </div>
            </div>
          </div>

          {/* FR4: Partial Transcript Banner */}
          {(() => {
            // Detect if transcript is partial/incomplete
            const hasDiarization = diarization.length > 0;
            const hasTurnGaps =
              hasDiarization &&
              diarization.some(
                (turn, idx) =>
                  turn.turnIndex !== undefined &&
                  idx > 0 &&
                  diarization[idx - 1].turnIndex !== undefined &&
                  turn.turnIndex! - diarization[idx - 1].turnIndex! > 1
              );
            const hasRawOnly = rawText.length > 0 && !hasDiarization;
            const hasEmptySegments =
              hasDiarization &&
              diarization.some((turn) => !turn.text || turn.text.trim() === "");
            const isPartialTranscript =
              hasTurnGaps || hasRawOnly || hasEmptySegments;
            return isPartialTranscript ? (
              <div className="mb-4 p-3 rounded-md bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-800 dark:text-amber-200" />
                  <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                    Transcript incomplete — some segments may be missing
                  </p>
                </div>
              </div>
            ) : null;
          })()}

          {/* Header with icon and export buttons */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <SoundWaveIcon />
              <h2 className="text-xl font-semibold text-primary leading-7">
                {transcriptTab === "diarized"
                  ? "Diarization"
                  : "Raw Transcript"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {diarization.length > 0 && transcriptTab === "diarized" && (
                <Button
                  onClick={() => setShowPlayback(!showPlayback)}
                  variant="outline"
                  className="flex items-center gap-2"
                  aria-label="Toggle simulated playback"
                >
                  <Play className="h-4 w-4" />
                  <span>Simulated Playback</span>
                </Button>
              )}
              {!isReadOnly && (
                <>
                  <Button
                    onClick={handleExportCsv}
                    disabled={diarization.length === 0}
                    className="flex items-center gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                    aria-label="Export diarization as CSV"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export CSV</span>
                  </Button>
                  <Button
                    onClick={handleDownloadJson}
                    disabled={diarization.length === 0}
                    className="flex items-center gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                    aria-label="Export diarization as JSON"
                  >
                    <FileJson className="h-4 w-4" />
                    <span>Export JSON</span>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Simulated Playback Component */}
          {showPlayback &&
            transcriptTab === "diarized" &&
            diarization.length > 0 && (
              <div className="mb-4">
                <SimulatedPlayback
                  segments={diarization}
                  onActiveSegmentChange={setActiveSegmentIndex}
                />
              </div>
            )}

          {/* Content */}
          {transcriptTab === "raw" ? (
            <div
              role="tabpanel"
              id="raw-transcript-panel"
              aria-labelledby="raw-transcript-tab"
              tabIndex={0}
            >
              {/* FR4: Partial Transcript Banner for Raw Tab */}
              {(() => {
                const isPartialRaw =
                  rawText.length > 0 &&
                  (rawText.trim().endsWith("...") ||
                    rawText.length < 100 ||
                    (diarization.length > 0 &&
                      rawText.length < diarization.length * 50));
                return isPartialRaw ? (
                  <div className="mb-4 p-3 rounded-md bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-800 dark:text-amber-200" />
                      <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                        Transcript incomplete — some segments may be missing
                      </p>
                    </div>
                  </div>
                ) : null;
              })()}
              {rawText ? (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap text-foreground leading-6">
                    {redactPII(rawText)}
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground">
                  Raw transcript not available.
                </p>
              )}
            </div>
          ) : (
            <div
              role="tabpanel"
              id="diarized-transcript-panel"
              aria-labelledby="diarized-transcript-tab"
              tabIndex={0}
            >
              {diarization.length === 0 ? (
                <p className="text-muted-foreground">
                  Diarized transcript not available.
                </p>
              ) : (
                <div className="flex flex-col">
                  {/* Table Header */}
                  <div className="flex border-b border-border">
                    <div className="w-16 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Turn
                      </div>
                    </div>
                    <div className="w-28 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Speaker
                      </div>
                    </div>
                    <div className="flex-1 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Text
                      </div>
                    </div>
                    <div className="w-28 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Sentiment
                      </div>
                    </div>
                  </div>

                  {/* Table Rows */}
                  {diarization.map((turn, idx) => {
                    const isEven = idx % 2 === 0;
                    const isActive = activeSegmentIndex === idx;
                    const sentimentType = getSentimentType(
                      turn.sentiment || "Calm"
                    );
                    const sentimentLabel = getSentimentLabel(
                      turn.sentiment || "Calm"
                    );

                    return (
                      <div
                        key={turn.turnIndex ?? idx}
                        data-segment-index={idx}
                        className={`flex border-b border-border transition-all duration-300 ${
                          isActive
                            ? "bg-primary/20 border-l-4 border-l-primary shadow-sm"
                            : isEven
                            ? "bg-primary/10"
                            : ""
                        }`}
                        role="row"
                        aria-label={`Segment ${idx + 1}, ${turn.speaker}, ${
                          isActive ? "currently playing" : ""
                        }`}
                        aria-current={isActive ? "true" : undefined}
                      >
                        {/* Turn Column */}
                        <div className="w-16 p-3">
                          <div className="text-sm text-foreground line-clamp-1">
                            {turn.turnIndex ?? idx}
                          </div>
                        </div>
                        {/* Speaker Column - FR4: Speaker Fallback */}
                        <div className="w-28 p-3">
                          <SpeakerLabel
                            speaker={turn.speaker}
                            turnIndex={turn.turnIndex ?? idx}
                          />
                        </div>
                        {/* Text Column */}
                        <div className="flex-1 p-3">
                          <div className="text-sm text-foreground leading-5">
                            {redactPII(turn.text)}
                          </div>
                        </div>
                        {/* Sentiment Column */}
                        <div className="w-28 px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <SentimentIcon type={sentimentType} />
                            <span className="text-sm text-foreground line-clamp-1">
                              {sentimentLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Column */}
      <div className="flex flex-col gap-5 w-full">
        {/* Conversation Notes Section */}
        <ConversationNotesSection call={call} isReadOnly={isReadOnly} />

        {/* Flags Section */}
        <FlagsSection call={call} isReadOnly={isReadOnly} />

        {/* Detected Anomalies Section */}
        <DetectedAnomaliesSection />

        {/* AI Insights Section */}
        <AIInsightsSection />
      </div>
    </div>
  );
}

interface ConversationNote {
  id: string;
  text: string;
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
  updatedBy?: string;
}

function ConversationNotesSection({
  call,
  isReadOnly = false,
}: {
  call: Call;
  isReadOnly?: boolean;
}) {
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  // Persist notes to localStorage, keyed by callId
  const storageKey = `conversation-notes-${call.callId}`;
  const [notes, setNotes] = useLocalStorage<ConversationNote[]>(storageKey, []);

  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAddNote = () => {
    setIsAddingNote(true);
    setNoteText("");
    setError(null);
  };

  const handleEditNote = (note: ConversationNote) => {
    setEditingNoteId(note.id);
    setNoteText(note.text);
    setError(null);
  };

  const handleDeleteNote = (noteId: string) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }
    setNotes((prev) => prev.filter((note) => note.id !== noteId));
  };

  const handleSaveNote = () => {
    const trimmedText = noteText.trim();
    if (!trimmedText) {
      setError("Note text is required");
      return;
    }
    if (trimmedText.length > 1000) {
      setError("Note must be 1000 characters or less");
      return;
    }

    const now = new Date().toISOString();
    const userName = selectedProfile?.label || "User";

    if (editingNoteId) {
      // Update existing note
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingNoteId
            ? {
                ...note,
                text: trimmedText,
                updatedAt: now,
                updatedBy: userName,
              }
            : note
        )
      );
      setEditingNoteId(null);
    } else {
      // Add new note
      const newNote: ConversationNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: trimmedText,
        createdAt: now,
        createdBy: userName,
      };
      setNotes((prev) => [...prev, newNote]);
      setIsAddingNote(false);
    }

    setNoteText("");
    setError(null);
  };

  const handleCancel = () => {
    setIsAddingNote(false);
    setEditingNoteId(null);
    setNoteText("");
    setError(null);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px]">
          Conversation Notes
        </h2>
        {!isReadOnly && !isAddingNote && !editingNoteId && (
          <Button variant="outline" onClick={handleAddNote} className="text-sm">
            + Add Note
          </Button>
        )}
      </div>

      {/* Add/Edit Note Form */}
      {(isAddingNote || editingNoteId) && (
        <div className="mb-4 p-4 rounded-lg border border-primary/20 bg-background">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                {editingNoteId ? "Edit Note" : "New Note"}
              </label>
              <textarea
                value={noteText}
                onChange={(e) => {
                  setNoteText(e.target.value);
                  setError(null);
                }}
                placeholder="Enter your note about this conversation..."
                className="w-full min-h-[100px] p-3 rounded-md border border-input bg-background text-foreground text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                autoFocus
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-muted-foreground">
                  {noteText.length}/1000 characters
                </span>
                {error && (
                  <span className="text-xs text-destructive">{error}</span>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleCancel} size="sm">
                Cancel
              </Button>
              <Button
                onClick={handleSaveNote}
                size="sm"
                disabled={!noteText.trim()}
              >
                {editingNoteId ? "Save Changes" : "Add Note"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Notes List */}
      {notes.length > 0 ? (
        <div className="space-y-3">
          {notes
            .filter((note) => editingNoteId !== note.id) // Hide note being edited
            .map((note) => (
              <div
                key={note.id}
                className="p-4 rounded-lg border border-border bg-background"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p className="text-sm text-foreground whitespace-pre-wrap leading-5">
                      {note.text}
                    </p>
                  </div>
                  {!isReadOnly && (
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditNote(note)}
                        className="h-8 w-8 p-0"
                        aria-label="Edit note"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteNote(note.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        aria-label="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  {note.updatedAt ? (
                    <>
                      Updated by {note.updatedBy} on{" "}
                      {formatDate(note.updatedAt)}
                    </>
                  ) : (
                    <>
                      Created by {note.createdBy} on{" "}
                      {formatDate(note.createdAt)}
                    </>
                  )}
                </div>
              </div>
            ))}
        </div>
      ) : !isAddingNote && !editingNoteId ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <p className="text-muted-foreground mb-2">No notes yet</p>
          <p className="text-sm text-muted-foreground mb-4">
            Start capturing key observations from the call
          </p>
          {!isReadOnly && (
            <Button
              variant="outline"
              onClick={handleAddNote}
              className="text-sm"
            >
              + Add your first note
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

function FlagsSection({
  call,
  isReadOnly: _isReadOnly = false,
}: {
  call: Call;
  isReadOnly?: boolean;
}) {
  // Use flags with codes if available, otherwise fall back to anomaly justification
  const flags = call.flags || [];
  const anomaly = call.anomaly || { flag: "Green" as const, justification: [] };

  let flagItems: Array<{
    code: string;
    description: string;
    severity: "high" | "medium" | "low";
  }> = [];

  if (flags.length > 0) {
    // Use flags from BFF (with codes)
    flagItems = flags.map((flag) => ({
      code: flag.code,
      description: redactPII(flag.description),
      severity: flag.severity,
    }));
  } else if (anomaly.justification && anomaly.justification.length > 0) {
    // Fall back to anomaly justification (without codes)
    const severity =
      anomaly.flag === "Red"
        ? "high"
        : anomaly.flag === "Yellow"
        ? "medium"
        : "low";
    flagItems = anomaly.justification.map((j, idx) => ({
      code: `FLAG_${idx + 1}`,
      description: redactPII(j),
      severity,
    }));
  }

  // Group flags by severity
  const criticalFlags = flagItems.filter((f) => f.severity === "high");
  const warningFlags = flagItems.filter((f) => f.severity === "medium");
  const goodFlags = flagItems.filter((f) => f.severity === "low");

  if (flagItems.length === 0) {
    return (
      <div className="p-6 rounded-lg border border-primary/30 bg-card">
        <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
          Flags
        </h2>
        <p className="text-muted-foreground">No flags detected</p>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
        Flags
      </h2>
      <div className="flex flex-col gap-4">
        {/* Critical Flags */}
        {criticalFlags.length > 0 && (
          <div className="p-4 rounded-lg border border-red-500 bg-red-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded bg-red-500 flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-white"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM14 9C14.5523 9 15 9.44771 15 10C15 10.5523 14.5523 11 14 11H6C5.44772 11 5 10.5523 5 10C5 9.44771 5.44772 9 6 9H14Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <span className="text-base font-semibold text-foreground">
                Critical - Action Required
              </span>
            </div>

            {/* Flag Items */}
            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground mb-2">
                Issues Detected:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-foreground">
                {criticalFlags.map((flag, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{flag.code}</span>:{" "}
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Warning Flags */}
        {warningFlags.length > 0 && (
          <div className="p-4 rounded-lg border border-amber-500 bg-amber-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded bg-amber-500 flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-white"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM10.0098 13C10.5621 13 11.0098 13.4477 11.0098 14C11.0098 14.5523 10.5621 15 10.0098 15H10C9.44771 15 9 14.5523 9 14C9 13.4477 9.44771 13 10 13H10.0098ZM10 5C10.5523 5 11 5.44772 11 6V10C11 10.5523 10.5523 11 10 11C9.44771 11 9 10.5523 9 10V6C9 5.44772 9.44771 5 10 5Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <span className="text-base font-semibold text-foreground">
                Warning
              </span>
            </div>

            {/* Flag Items */}
            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground mb-2">
                Issues Detected:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-foreground">
                {warningFlags.map((flag, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{flag.code}</span>:{" "}
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Good Flags (if any) */}
        {goodFlags.length > 0 && (
          <div className="p-4 rounded-lg border border-green-500 bg-green-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded bg-green-500 flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-white"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM12.293 7.29297C12.6835 6.90248 13.3165 6.90246 13.707 7.29297C14.0975 7.68348 14.0975 8.31652 13.707 8.70703L9.70703 12.707C9.31652 13.0975 8.6835 13.0975 8.29297 12.707L6.29297 10.707C5.90244 10.3165 5.90244 9.68349 6.29297 9.29297C6.6835 8.90248 7.31652 8.90246 7.70703 9.29297L9 10.5859L12.293 7.29297Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <span className="text-base font-semibold text-foreground">
                Good
              </span>
            </div>

            {/* Flag Items */}
            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground mb-2">
                Notes:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-foreground">
                {goodFlags.map((flag, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{flag.code}</span>:{" "}
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetectedAnomaliesSection() {
  const anomalies = [
    {
      turn: 1,
      note: "Overlapping speech",
      severity: "moderate" as const,
      confidence: 0.81,
    },
    {
      turn: 2,
      note: "Silence gap",
      severity: "moderate" as const,
      confidence: 0.77,
    },
    {
      turn: 3,
      note: "Missing ID verification",
      severity: "critical" as const,
      confidence: 0.89,
    },
  ];

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
        Detected Anomalies
      </h2>
      <div className="flex flex-col">
        {/* Table Header */}
        <div className="flex border-b border-border">
          <div className="w-16 p-3">
            <div className="text-sm font-bold text-muted-foreground">Turn</div>
          </div>
          <div className="flex-1 p-3">
            <div className="text-sm font-bold text-muted-foreground">Note</div>
          </div>
          <div className="w-28 p-3">
            <div className="text-sm font-bold text-muted-foreground">
              Severity
            </div>
          </div>
          <div className="w-24 p-3">
            <div className="text-sm font-bold text-muted-foreground">
              Confidence
            </div>
          </div>
        </div>

        {/* Table Rows */}
        {anomalies.map((anomaly, idx) => (
          <div
            key={idx}
            className={`flex border-b border-border ${
              idx % 2 === 0 ? "bg-primary/10" : ""
            }`}
          >
            <div className="w-16 p-3">
              <div className="text-sm text-foreground">{anomaly.turn}</div>
            </div>
            <div className="flex-1 p-3">
              <div className="text-sm text-foreground">{anomaly.note}</div>
            </div>
            <div className="w-28 p-3">
              <AnomalyBadge type={anomaly.severity} />
            </div>
            <div className="w-24 p-3">
              <div className="text-sm text-foreground">
                {anomaly.confidence.toFixed(2)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIInsightsSection() {
  const insights = [
    "Detected empathetic phrase with 0.91 confidence.",
    "Possible missing compliance confirmation at 01:28.",
    "Sentiment recovered from negative to positive after 01:00.",
  ];
  const alignment = 92;

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
        AI Insights
      </h2>
      <div className="flex flex-col gap-3">
        <ul className="list-disc list-inside space-y-2 text-sm text-foreground">
          {insights.map((insight, idx) => (
            <li key={idx}>{insight}</li>
          ))}
        </ul>
        <div className="mt-2 pt-3 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              AI-Human Alignment:
            </span>
            <span className="text-sm font-semibold text-primary">
              {alignment}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SoundWaveIcon() {
  return (
    <div className="w-6 h-6 relative overflow-hidden">
      <div className="w-0.5 h-1.5 left-[1px] top-[9px] absolute bg-foreground" />
      <div className="w-0.5 h-2.5 left-[6px] top-[7px] absolute bg-foreground" />
      <div className="w-0.5 h-4 left-[11px] top-[3px] absolute bg-foreground" />
      <div className="w-0.5 h-2.5 left-[16px] top-[7px] absolute bg-foreground" />
      <div className="w-0.5 h-1.5 left-[21px] top-[9px] absolute bg-foreground" />
    </div>
  );
}

function ScoreOverrideEditor({
  call,
  isQC,
  isReadOnly,
  aiScore,
  finalScore,
  onScoreOverrideSaved,
}: {
  call: Call;
  isQC: boolean;
  isReadOnly: boolean;
  aiScore: number;
  finalScore: number;
  onScoreOverrideSaved: (updatedCall: Call) => void;
}) {
  const scoreCard = call.scoreCard || { groups: [] };
  const groups = scoreCard.groups || [];

  const {
    overrideScore,
    loading: saving,
    error: saveError,
  } = useScoreOverride();
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [overrideType, setOverrideType] = useState<string>("");
  const [newScore, setNewScore] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const successMessageTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const canEdit = isQC && !isReadOnly;

  // Cleanup timeout on unmount or when successMessage changes
  useEffect(() => {
    if (successMessage) {
      // Clear any existing timeout
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
      }
      // Set new timeout
      successMessageTimeoutRef.current = setTimeout(() => {
        setSuccessMessage(null);
        successMessageTimeoutRef.current = null;
      }, 3000);
    }

    // Cleanup function
    return () => {
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
        successMessageTimeoutRef.current = null;
      }
    };
  }, [successMessage]);

  // MVP: Always show editor - frontend-only implementation
  // No endpoint availability check needed

  const handleResetForm = () => {
    setSelectedGroup("");
    setOverrideType("");
    setNewScore("");
    setReason("");
    setError(null);
  };

  const handleSaveClick = () => {
    // Validation
    if (!selectedGroup) {
      setError("Please select a group to adjust");
      return;
    }
    if (!overrideType) {
      setError("Please select an override type");
      return;
    }
    const scoreNum = Number(newScore);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 15) {
      setError("New score must be a number between 0 and 15");
      return;
    }
    if (reason.trim().length > 500) {
      setError("Reason must be 500 characters or less");
      return;
    }

    setError(null);
    setShowConfirmDialog(true);
  };

  const handleConfirmSave = async () => {
    setError(null);

    try {
      const result = await overrideScore({
        call,
        overrideType: overrideType as "increase" | "decrease" | "set",
        selectedGroupId: selectedGroup,
        newScore: Number(newScore),
        reason: reason.trim() || undefined,
      });

      // Update call with new score override (stored locally, no API call)
      const updatedCall: Call & {
        scoreOverride?: {
          originalAiScore: number;
          finalScore: number;
          reason: string | null;
          overriddenBy: string;
          overriddenAt: string;
        };
      } = {
        ...call,
        scores: {
          aiScore: result.aiScore,
          finalScore: result.finalScore,
          confidence: call.scores?.confidence ?? 0.83,
        },
        // Store override metadata for display (local only, not in API contract)
        scoreOverride: {
          originalAiScore: result.aiScore,
          finalScore: result.finalScore,
          reason: reason.trim() || null,
          overriddenBy: result.overriddenBy,
          overriddenAt: result.overriddenAt,
        },
      };

      // Close dialog only on success
      setShowConfirmDialog(false);

      // Update local state - no API call, no refetch
      onScoreOverrideSaved(updatedCall);
      // Reset form after successful save
      setSelectedGroup("");
      setOverrideType("");
      setNewScore("");
      setReason("");
      setSuccessMessage("Score override saved successfully");
    } catch (err) {
      // Error is already handled by hook and set in saveError
      // MVP: Keep dialog open to show error (no endpoint availability check needed)
      setError(saveError || "Failed to override score");
    }
  };

  // Calculate final score for confirmation dialog
  const calculateFinalScore = (): number => {
    if (!selectedGroup || !overrideType || !newScore) return finalScore;

    const selectedGroupData = groups.find(
      (g) => g.groupId.toString() === selectedGroup
    );
    if (!selectedGroupData) return finalScore;

    const groupCurrentScore = selectedGroupData.questions.reduce(
      (sum, q) => sum + q.score,
      0
    );
    const groupMaxScore = selectedGroupData.questions.reduce(
      (sum, q) => sum + q.maxPoint,
      0
    );
    const scoreNum = Number(newScore);

    if (overrideType === "increase") {
      // For increase: calculate proportional increase based on group weight
      const scoreDiff = scoreNum - groupCurrentScore;
      if (scoreDiff > 0) {
        const totalMaxScore = groups.reduce(
          (total, g) =>
            total + g.questions.reduce((sum, q) => sum + q.maxPoint, 0),
          0
        );
        const groupWeight =
          totalMaxScore > 0 ? groupMaxScore / totalMaxScore : 0;
        const groupScoreIncrease = scoreDiff / groupMaxScore;
        const finalScoreIncrease = groupScoreIncrease * groupWeight * 100;
        return Math.min(
          100,
          Math.max(0, Math.round(finalScore + finalScoreIncrease))
        );
      } else {
        // No increase, return current final score
        return finalScore;
      }
    } else if (overrideType === "decrease") {
      // For decrease: calculate proportional decrease based on group weight
      const scoreDiff = groupCurrentScore - scoreNum;
      if (scoreDiff > 0) {
        const totalMaxScore = groups.reduce(
          (total, g) =>
            total + g.questions.reduce((sum, q) => sum + q.maxPoint, 0),
          0
        );
        const groupWeight =
          totalMaxScore > 0 ? groupMaxScore / totalMaxScore : 0;
        const groupScoreDecrease = scoreDiff / groupMaxScore;
        const finalScoreDecrease = groupScoreDecrease * groupWeight * 100;
        return Math.min(
          100,
          Math.max(0, Math.round(finalScore - finalScoreDecrease))
        );
      } else {
        // No decrease, return current final score
        return finalScore;
      }
    } else {
      const groupPercentage =
        groupMaxScore > 0 ? (scoreNum / groupMaxScore) * 100 : 0;
      const totalMaxScore = groups.reduce(
        (total, g) =>
          total + g.questions.reduce((sum, q) => sum + q.maxPoint, 0),
        0
      );
      const groupWeight = totalMaxScore > 0 ? groupMaxScore / totalMaxScore : 0;
      const currentGroupPercentage =
        groupMaxScore > 0 ? (groupCurrentScore / groupMaxScore) * 100 : 0;
      const adjustment =
        (groupPercentage - currentGroupPercentage) * groupWeight;
      return Math.min(100, Math.max(0, Math.round(aiScore + adjustment)));
    }
  };

  // Editable form for QC role - matching Figma design
  if (!canEdit) {
    return null; // Hide for non-QC roles
  }

  return (
    <>
      <div
        className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 bg-card flex flex-col justify-start items-start gap-5"
        aria-busy={saving}
      >
        {/* Title with icon */}
        <div className="inline-flex justify-start items-center gap-2">
          <div className="size-6 relative overflow-hidden">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div className="text-primary text-xl font-semibold font-['Inter'] leading-7">
            Override Justification
          </div>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="self-stretch p-3 rounded-md bg-destructive/10 border border-destructive/20"
          >
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="self-stretch p-3 rounded-md bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800"
          >
            <p className="text-sm text-green-800 dark:text-green-200">
              {successMessage}
            </p>
          </div>
        )}

        {/* Three fields in a row */}
        <div className="self-stretch inline-flex justify-start items-end gap-5 flex-nowrap">
          {/* Group to adjust */}
          <div className="w-60 flex flex-col justify-start items-start gap-1">
            <div className="inline-flex justify-start items-center gap-2 h-5">
              <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                Group to adjust
              </div>
            </div>
            <Select
              value={selectedGroup}
              onValueChange={setSelectedGroup}
              disabled={groups.length === 0 || saving}
            >
              <SelectTrigger className="self-stretch h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex items-center [&>span:first-child]:flex-1 [&>span:first-child]:min-w-0 [&>span:first-child]:text-left [&>span:first-child]:truncate">
                <SelectValue
                  placeholder={
                    groups.length === 0 ? "No groups available" : "Select..."
                  }
                />
              </SelectTrigger>
              <SelectContent className="min-w-[var(--radix-select-trigger-width)] max-w-[300px] [&_[data-radix-select-viewport]]:!min-w-[300px] [&_[data-radix-select-item]]:!items-start [&_[data-radix-select-item]]:!py-2 [&_[data-radix-select-item-text]]:!whitespace-normal [&_[data-radix-select-item-text]]:!break-words [&_[data-radix-select-item-text]]:!block [&_[data-radix-select-item-text]]:!w-full">
                {groups.length === 0 ? (
                  <SelectItem value="" disabled>
                    No groups available
                  </SelectItem>
                ) : (
                  groups.map((group) => (
                    <SelectItem
                      key={group.groupId}
                      value={group.groupId.toString()}
                    >
                      {group.groupName}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Override Type */}
          <div className="w-60 flex flex-col justify-start items-start gap-1">
            <div className="inline-flex justify-start items-center gap-2 h-5">
              <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                Override Type
              </div>
            </div>
            <Select value={overrideType} onValueChange={setOverrideType}>
              <SelectTrigger className="self-stretch h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="increase">Increase</SelectItem>
                <SelectItem value="decrease">Decrease</SelectItem>
                <SelectItem value="set">Set</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* New Score - smaller width to fit all three */}
          <div className="w-40 flex flex-col justify-start items-start gap-1">
            <div className="inline-flex justify-start items-center gap-2 h-5">
              <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                New Score (max 15)
              </div>
            </div>
            <Input
              type="number"
              min="0"
              max="15"
              value={newScore}
              onChange={(e) => {
                const value = e.target.value;
                if (
                  value === "" ||
                  (!isNaN(Number(value)) &&
                    Number(value) >= 0 &&
                    Number(value) <= 15)
                ) {
                  setNewScore(value);
                  setError(null);
                }
              }}
              placeholder="Enter score"
              className="self-stretch h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40"
              disabled={saving}
            />
          </div>
        </div>

        {/* Reason for Override */}
        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
          <div className="self-stretch flex flex-col justify-start items-start gap-2">
            <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-4">
              Reason for Override
            </div>
            <Textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError(null);
              }}
              placeholder="Explain why the AI score was adjusted..."
              className="w-full h-20 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-border resize-none"
              maxLength={500}
              disabled={saving}
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="self-stretch inline-flex justify-end items-center gap-2">
          <Button
            variant="outline"
            onClick={handleResetForm}
            disabled={saving}
            className="px-4 py-2 bg-card rounded-md outline outline-1 outline-offset-[-1px] outline-border"
          >
            <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-6">
              Reset Form
            </div>
          </Button>
          <Button
            onClick={handleSaveClick}
            disabled={
              saving ||
              !selectedGroup ||
              !overrideType ||
              !newScore ||
              isNaN(Number(newScore)) ||
              Number(newScore) < 0 ||
              Number(newScore) > 15
            }
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md flex justify-center items-center gap-2"
          >
            {saving ? (
              <>
                <LoadingSpinner size="sm" />
                <div className="justify-start text-primary-foreground text-sm font-medium font-['Inter'] leading-6">
                  Saving...
                </div>
              </>
            ) : (
              <div className="justify-start text-primary-foreground text-sm font-medium font-['Inter'] leading-6">
                Save Override
              </div>
            )}
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Score Override</DialogTitle>
            <DialogDescription>
              Are you sure you want to override the score? This will adjust the
              final score based on your group selection. This change will be
              visible to all roles after the page reloads.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {error && (
              <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
            <div className="p-3 rounded-md bg-muted border border-border">
              <div className="text-sm text-foreground space-y-2">
                <div>
                  <span className="font-semibold">Group:</span>{" "}
                  {groups.find((g) => g.groupId.toString() === selectedGroup)
                    ?.groupName || "N/A"}
                </div>
                <div>
                  <span className="font-semibold">Override Type:</span>{" "}
                  {overrideType}
                </div>
                <div>
                  <span className="font-semibold">New Score:</span> {newScore}
                </div>
                <div>
                  <span className="font-semibold">AI Score:</span> {aiScore}
                </div>
                <div>
                  <span className="font-semibold">Calculated Final Score:</span>{" "}
                  {calculateFinalScore()}
                </div>
                {reason && (
                  <div>
                    <span className="font-semibold">Reason:</span>
                    <p className="mt-1 whitespace-pre-wrap">{reason}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmSave} disabled={saving}>
              {saving ? "Saving..." : "Confirm Override"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AIHumanScoringTable({
  call,
  groups,
  aiScore,
  finalScore,
  confidence,
  scoreDiff,
}: {
  call: Call;
  groups: Call["scoreCard"]["groups"];
  aiScore: number;
  finalScore: number;
  confidence: number;
  scoreDiff: number;
}) {
  // Format date helper
  const formatDateShort = (date: string | Date): string => {
    const d = typeof date === "string" ? new Date(date) : date;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Calculate scores for each group
  type GroupScore = {
    groupName: string;
    aiScore: number;
    finalScore: number;
    maxScore: number;
    adjustedBy: "AI" | string;
    date: string;
    change: number;
    reviewerType?: "QC" | "TL" | "SA";
  };

  const groupScores: GroupScore[] = groups.map((group) => {
    const aiGroupScore = group.questions.reduce((sum, q) => sum + q.score, 0);
    const maxScore = group.questions.reduce((sum, q) => sum + q.maxPoint, 0);

    // For now, we'll use AI score as final score unless there's override data
    // In a real implementation, this would come from override history
    const finalGroupScore = aiGroupScore;

    return {
      groupName: group.groupName,
      aiScore: aiGroupScore,
      finalScore: finalGroupScore,
      maxScore,
      adjustedBy: "AI" as const,
      date: formatDateShort(call.processDate),
      change: 0,
    };
  });

  // Mock override data - in real implementation, this would come from API
  const overrideData: Record<
    string,
    {
      adjustedBy: string;
      change: number;
      date: string;
      reviewerType: "QC" | "TL" | "SA";
    }
  > = {
    "Paraphrasing & Assurance": {
      adjustedBy: "QC_Maria",
      change: 2,
      date: formatDateShort(call.processDate),
      reviewerType: "QC",
    },
    "Solving the issue": {
      adjustedBy: "QC_Maria",
      change: -5,
      date: formatDateShort(call.processDate),
      reviewerType: "QC",
    },
    Closing: {
      adjustedBy: "TL_Jorge",
      change: 10,
      date: formatDateShort(call.processDate),
      reviewerType: "TL",
    },
    "Interaction health": {
      adjustedBy: "TL_Jorge",
      change: 6,
      date: formatDateShort(call.processDate),
      reviewerType: "TL",
    },
  };

  // Apply override data to group scores
  const scoresWithOverrides = groupScores.map((score) => {
    const override = overrideData[score.groupName];
    if (override) {
      return {
        ...score,
        finalScore: score.aiScore + override.change,
        adjustedBy: override.adjustedBy,
        date: override.date,
        change: override.change,
        reviewerType: override.reviewerType,
      };
    }
    return score;
  });

  const getReviewerColor = (reviewerType?: "QC" | "TL" | "SA") => {
    if (reviewerType === "QC") return "🟦";
    if (reviewerType === "TL") return "🟨";
    if (reviewerType === "SA") return "🟩";
    return "";
  };

  return (
    <div className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-4">
      <div className="inline-flex justify-start items-center gap-2">
        <div className="size-6 relative overflow-hidden flex items-center justify-center">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-primary"
          >
            <path
              d="M15 2V4M15 20V22M2 15H4M2 9H4M20 15H22M20 9H22M9 2V4M9 20V22M6 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V6C4 4.89543 4.89543 4 6 4ZM10 9H14C14.5523 9 15 9.44772 15 10V14C15 14.5523 14.5523 15 14 15H10C9.44772 15 9 14.5523 9 14V10C9 9.44772 9.44772 9 10 9Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="justify-start text-primary text-xl font-semibold font-['Inter'] leading-7">
          AI vs Human Scoring
        </div>
      </div>

      <div className="self-stretch inline-flex justify-start items-stretch">
        {/* Group Column */}
        <div className="w-52 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Group
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.groupName}
              </div>
            </div>
          ))}
        </div>

        {/* AI → Final Column */}
        <div className="w-24 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              AI → Final
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.aiScore} → {score.finalScore}
              </div>
            </div>
          ))}
        </div>

        {/* Max Column */}
        <div className="w-16 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Max
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.maxScore}
              </div>
            </div>
          ))}
        </div>

        {/* Adjusted by Column */}
        <div className="flex-1 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="w-32 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Adjusted by
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start whitespace-nowrap">
                {score.adjustedBy === "AI" ? (
                  <span className="text-primary text-sm font-normal font-['Inter'] leading-5">
                    AI
                  </span>
                ) : (
                  <span className="text-primary text-sm font-normal font-['Inter'] leading-5">
                    {getReviewerColor(score.reviewerType)} {score.adjustedBy} |{" "}
                    {score.change > 0 ? (
                      <span className="text-green-600 dark:text-green-400">
                        ▲ +{score.change}
                      </span>
                    ) : (
                      <span className="text-red-600 dark:text-red-400">
                        ▼ {score.change}
                      </span>
                    )}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Date Column */}
        <div className="w-28 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="w-32 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Date
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Overall Scores */}
      <div className="justify-start">
        <span className="text-primary text-base font-normal font-['Inter'] leading-7">
          AI Score: {aiScore} |{" "}
        </span>
        <span className="text-primary text-base font-bold font-['Inter'] leading-7">
          Final Score: {finalScore}
        </span>
        {scoreDiff !== 0 && (
          <>
            <span className="text-primary text-base font-normal font-['Inter'] leading-7">
              {" "}
              ✅{" "}
            </span>
            <span className="text-green-600 dark:text-green-400 text-base font-normal font-['Inter'] leading-7">
              ({scoreDiff > 0 ? "+" : ""}
              {scoreDiff})
            </span>
          </>
        )}
        <br />
        <span className="text-primary text-base font-normal font-['Inter'] leading-7">
          AI Confidence Average: {confidence.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

function CoachingFeedbackSummary({ call }: { call: Call }) {
  // Mock coaching feedback summary - in real implementation, this would come from API
  // For now, show example summary or use actual feedback if available
  const summary = call.qcFeedback?.summary
    ? call.qcFeedback.summary
    : "• Great empathy and resolution handling. \n• Missing compliance step now corrected. \n• Suggest follow-up training on ID protocol.";

  return (
    <div className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-5">
      <div className="inline-flex justify-start items-center gap-2">
        <div className="size-6 relative overflow-hidden">
          <MessageSquare className="size-5 text-foreground" />
        </div>
        <div className="justify-start text-primary text-xl font-semibold font-['Inter'] leading-7">
          Coaching Feedback Summary
        </div>
      </div>
      <div className="w-full justify-start text-primary text-base font-normal font-['Inter'] leading-7 whitespace-pre-line">
        {redactPII(summary)}
      </div>
    </div>
  );
}

function ReviewerHistory({ call: _call }: { call: Call }) {
  // Mock reviewer history - in real implementation, this would come from API
  // TODO: Replace with actual API endpoint when available
  const history: Array<{
    reviewer: string;
    reviewerType: "QC" | "TL" | "SA" | "System";
    date: string;
    action: string;
    details?: string;
    reason?: string;
  }> = [];

  // Placeholder message when no history is available
  // In production, this would fetch from an API endpoint like:
  // GET /api/v1/calls/:callId/review-history

  const getReviewerColor = (reviewerType: "QC" | "TL" | "SA" | "System") => {
    if (reviewerType === "QC") return "🟦";
    if (reviewerType === "TL") return "🟨";
    if (reviewerType === "SA") return "🟩";
    return "🟪";
  };

  const [selectedFilter, setSelectedFilter] = useState<
    "All" | "QC" | "TL" | "SA" | "System"
  >("All");

  const filteredHistory = history.filter((item) => {
    if (selectedFilter === "All") return true;
    return item.reviewerType === selectedFilter;
  });

  return (
    <div className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-4">
      <div className="inline-flex justify-start items-center gap-2">
        <div className="size-6 relative overflow-hidden">
          <History className="size-6 text-primary" />
        </div>
        <div className="justify-start text-primary text-xl font-semibold font-['Inter'] leading-7">
          Reviewer History
        </div>
      </div>

      <div className="self-stretch inline-flex justify-between items-center">
        <div className="flex justify-start items-center">
          <button
            onClick={() => setSelectedFilter("All")}
            className={`h-9 px-4 ${
              selectedFilter === "All"
                ? "bg-accent rounded-tl-md rounded-bl-md outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-accent-foreground text-sm font-medium font-['Inter'] leading-5">
                All
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("QC")}
            className={`h-9 px-4 ${
              selectedFilter === "QC"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟦 QC
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("TL")}
            className={`h-9 px-4 ${
              selectedFilter === "TL"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟨 TL
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("SA")}
            className={`h-9 px-4 ${
              selectedFilter === "SA"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟩 SA
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("System")}
            className={`h-9 px-4 rounded-tr-md rounded-br-md ${
              selectedFilter === "System"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟪 System
              </div>
            </div>
          </button>
        </div>

        <div className="w-60 flex justify-start items-center gap-1">
          <div className="flex-1 h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex justify-start items-center gap-2.5">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-normal font-['Inter'] leading-5">
              Show all actions
            </div>
            <ChevronLeft className="size-4 text-primary opacity-50 rotate-[-90deg]" />
          </div>
        </div>
      </div>

      <div className="self-stretch justify-start text-primary text-base font-normal font-['Inter'] leading-7">
        Showing {filteredHistory.length} records
      </div>

      <div className="self-stretch flex flex-col justify-start items-start">
        {filteredHistory.length === 0 ? (
          <div className="self-stretch p-6 text-center text-muted-foreground text-sm">
            No reviewer history available. This data will be populated when
            review actions are performed.
          </div>
        ) : (
          filteredHistory.map((item, idx) => (
            <div
              key={idx}
              className={`self-stretch p-3 ${
                idx % 2 === 1 ? "bg-primary/10" : ""
              } border-b border-primary/20 flex flex-col justify-center items-center gap-2.5`}
            >
              <div className="self-stretch justify-start">
                <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                  {getReviewerColor(item.reviewerType)}{" "}
                </span>
                <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                  {item.reviewer} ·{" "}
                </span>
                <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                  {item.date}
                </span>
                <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                  {" "}
                  │<br />│{" "}
                </span>
                <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                  {item.action}
                </span>
                {item.details && (
                  <>
                    <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                      {" "}
                      │<br />│{" "}
                    </span>
                    <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                      {item.details}
                    </span>
                  </>
                )}
                {item.reason && (
                  <>
                    <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                      {" "}
                      │<br />│{" "}
                    </span>
                    <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                      Reason:{" "}
                    </span>
                    <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                      {item.reason}
                    </span>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function OverridesTab({
  call,
  isQC,
  isReadOnly,
  aiScore,
  finalScore,
  onFeedbackSaved,
  onScoreOverrideSaved,
}: {
  call: Call;
  isQC: boolean;
  isReadOnly: boolean;
  aiScore: number;
  finalScore: number;
  onFeedbackSaved: (updatedCall: Call) => Promise<void>;
  onScoreOverrideSaved: (updatedCall: Call) => void;
}) {
  const confidence = call.scores?.confidence ?? 0.83;
  const scoreDiff = finalScore - aiScore;
  const scoreCard = call.scoreCard || { groups: [] };
  const groups = scoreCard.groups || [];

  return (
    <div className="self-stretch inline-flex justify-start items-start gap-5">
      <div className="flex-1 inline-flex flex-col justify-start items-start gap-5">
        {/* AI vs Human Scoring */}
        <AIHumanScoringTable
          call={call}
          groups={groups}
          aiScore={aiScore}
          finalScore={finalScore}
          confidence={confidence}
          scoreDiff={scoreDiff}
        />

        {/* Override Justification */}
        <ScoreOverrideEditor
          call={call}
          isQC={isQC}
          isReadOnly={isReadOnly}
          aiScore={aiScore}
          finalScore={finalScore}
          onScoreOverrideSaved={onScoreOverrideSaved}
        />

        {/* Coaching Feedback Summary */}
        <CoachingFeedbackSummary call={call} />

        {/* US23: Automated Coaching Recommendations (Prototype) */}
        <CoachingRecommendations call={call} />
      </div>

      <div className="flex-1 inline-flex flex-col justify-start items-start gap-5">
        {/* Feedback & Coaching */}
        <QCFeedbackEditor
          call={call}
          isQC={isQC}
          isReadOnly={isReadOnly}
          onFeedbackSaved={onFeedbackSaved}
        />

        {/* Reviewer History */}
        <ReviewerHistory call={call} />
      </div>
    </div>
  );
}

function SentimentIcon({
  type,
}: {
  type: "sad" | "upset" | "calm" | "happy" | "grateful";
}) {
  const colors = {
    sad: "#EA580C",
    upset: "#B91C1C",
    calm: "#A8A29E",
    happy: "#10B981",
    grateful: "#2DD4BF",
  };

  return (
    <div className="w-6 h-6">
      <svg viewBox="0 0 22 22" fill="none" className="w-[22px] h-[22px]">
        {type === "happy" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM14.2002 12.4004C14.5315 11.9586 15.1578 11.869 15.5996 12.2002C16.0414 12.5315 16.131 13.1578 15.7998 13.5996L15 13C15.7839 13.5879 15.7997 13.6 15.7998 13.6006L15.7979 13.6025C15.797 13.6036 15.7959 13.6051 15.7949 13.6064C15.7929 13.6091 15.7908 13.6126 15.7881 13.6162C15.7825 13.6234 15.7752 13.6327 15.7666 13.6436C15.7494 13.6653 15.7255 13.6937 15.6963 13.7285C15.6376 13.7984 15.5547 13.8938 15.4482 14.0049C15.2362 14.2261 14.926 14.5172 14.5254 14.8086C13.7275 15.3889 12.5254 16 11 16C9.47456 16 8.27255 15.3889 7.47461 14.8086C7.07397 14.5172 6.76382 14.2261 6.55176 14.0049C6.44532 13.8938 6.36235 13.7984 6.30371 13.7285C6.27447 13.6937 6.25062 13.6653 6.2334 13.6436C6.22482 13.6327 6.21747 13.6234 6.21191 13.6162C6.20915 13.6126 6.20708 13.6091 6.20508 13.6064C6.20407 13.6051 6.20296 13.6036 6.20215 13.6025L6.2002 13.6006C6.20057 13.5998 6.2224 13.5832 7 13L6.2002 13.5996C5.86896 13.1578 5.95861 12.5315 6.40039 12.2002C6.8421 11.8691 7.46744 11.9589 7.79883 12.4004L7.7998 12.3994C7.80041 12.4 7.80113 12.4006 7.80176 12.4014C7.80771 12.4089 7.81843 12.4237 7.83496 12.4434C7.86806 12.4828 7.92209 12.5439 7.99512 12.6201C8.1424 12.7738 8.36385 12.983 8.65039 13.1914C9.22745 13.6111 10.0255 14 11 14C11.9745 14 12.7726 13.6111 13.3496 13.1914C13.6361 12.983 13.8576 12.7738 14.0049 12.6201C14.0779 12.5439 14.1319 12.4828 14.165 12.4434C14.1816 12.4237 14.1923 12.4089 14.1982 12.4014L14.2012 12.3975V12.3984L14.2002 12.4004ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
        {type === "calm" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM14 14C14.5522 14 14.9999 14.4478 15 15C15 15.5523 14.5523 16 14 16H8C7.44772 16 7 15.5523 7 15C7.00007 14.4478 7.44776 14 8 14H14ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
        {type === "sad" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM11 12C12.5254 12 13.7275 12.6111 14.5254 13.1914C14.9259 13.4827 15.2362 13.7739 15.4482 13.9951C15.5546 14.1061 15.6377 14.2016 15.6963 14.2715C15.7255 14.3062 15.7494 14.3347 15.7666 14.3564C15.7751 14.3672 15.7825 14.3766 15.7881 14.3838C15.7908 14.3873 15.793 14.3909 15.7949 14.3936C15.7959 14.3948 15.7971 14.3964 15.7979 14.3975L15.7998 14.3994C15.7997 14.4 15.7838 14.4121 15 15L15.7998 14.4004C16.131 14.8422 16.0413 15.4685 15.5996 15.7998C15.1579 16.131 14.5326 16.0411 14.2012 15.5996L14.2002 15.6006L14.1982 15.5986C14.1923 15.5911 14.1814 15.5762 14.165 15.5566C14.1319 15.5172 14.0778 15.456 14.0049 15.3799C13.8576 15.2262 13.6361 15.0169 13.3496 14.8086C12.7726 14.389 11.9744 14 11 14C10.0256 14 9.22744 14.3889 8.65039 14.8086C8.36392 15.0169 8.1424 15.2262 7.99512 15.3799C7.92217 15.456 7.86807 15.5172 7.83496 15.5566C7.81853 15.5762 7.80773 15.5911 7.80176 15.5986L7.79883 15.6025V15.6016L7.7998 15.5996C7.46847 16.0414 6.84221 16.131 6.40039 15.7998C5.95875 15.4684 5.869 14.8422 6.2002 14.4004L7 15C6.21622 14.4122 6.20027 14.4 6.2002 14.3994L6.20215 14.3975C6.20295 14.3964 6.20412 14.3948 6.20508 14.3936C6.20705 14.3909 6.2092 14.3873 6.21191 14.3838C6.21746 14.3766 6.22487 14.3672 6.2334 14.3564C6.25061 14.3347 6.27453 14.3063 6.30371 14.2715C6.36235 14.2016 6.44538 14.1061 6.55176 13.9951C6.76382 13.7739 7.07403 13.4827 7.47461 13.1914C8.27254 12.6111 9.47463 12 11 12ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
        {type === "upset" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM11 12C12.5254 12 13.7275 12.6111 14.5254 13.1914C14.926 13.4828 15.2362 13.7739 15.4482 13.9951C15.5547 14.1062 15.6376 14.2016 15.6963 14.2715C15.7255 14.3063 15.7494 14.3347 15.7666 14.3564C15.7752 14.3673 15.7825 14.3766 15.7881 14.3838C15.7908 14.3874 15.7929 14.3909 15.7949 14.3936C15.7959 14.3949 15.797 14.3964 15.7979 14.3975L15.7998 14.3994C15.7997 14.3999 15.7884 14.4083 15.3213 14.7588L15.7998 14.4004C16.131 14.8422 16.0414 15.4685 15.5996 15.7998C15.1578 16.131 14.5315 16.0414 14.2002 15.5996V15.6006L14.2012 15.6025L14.1982 15.5986C14.1923 15.5911 14.1816 15.5763 14.165 15.5566C14.1319 15.5172 14.0779 15.4561 14.0049 15.3799C13.8576 15.2262 13.6361 15.017 13.3496 14.8086C12.7726 14.3889 11.9745 14 11 14C10.0255 14 9.22745 14.3889 8.65039 14.8086C8.36385 15.017 8.1424 15.2262 7.99512 15.3799C7.92209 15.4561 7.86806 15.5172 7.83496 15.5566C7.81843 15.5763 7.80771 15.5911 7.80176 15.5986C7.80076 15.5999 7.79967 15.6008 7.79883 15.6016C7.79894 15.6014 7.79966 15.6003 7.79883 15.5996C7.46744 16.0411 6.8421 16.1309 6.40039 15.7998C5.95861 15.4685 5.86896 14.8422 6.2002 14.4004L6.67871 14.7588C6.21605 14.4117 6.20051 14.4001 6.2002 14.3994L6.20215 14.3975C6.20296 14.3964 6.20407 14.3949 6.20508 14.3936C6.20708 14.3909 6.20915 14.3874 6.21191 14.3838C6.21747 14.3766 6.22482 14.3673 6.2334 14.3564C6.25062 14.3347 6.27447 14.3063 6.30371 14.2715C6.36235 14.2016 6.44532 14.1062 6.55176 13.9951C6.76382 13.7739 7.07397 13.4828 7.47461 13.1914C8.27255 12.6111 9.47456 12 11 12ZM5.57129 6.62891C5.77635 6.11625 6.35841 5.86646 6.87109 6.07129L9.37109 7.07129C9.88377 7.27636 10.1336 7.85839 9.92871 8.37109C9.72364 8.88375 9.1416 9.13358 8.62891 8.92871L6.12891 7.92871C5.61628 7.72362 5.36644 7.14158 5.57129 6.62891ZM15.1289 6.07129C15.6416 5.86642 16.2236 6.11625 16.4287 6.62891C16.6336 7.14161 16.3838 7.72364 15.8711 7.92871L13.3711 8.92871C12.8584 9.13354 12.2764 8.88375 12.0713 8.37109C11.8664 7.85842 12.1163 7.27637 12.6289 7.07129L15.1289 6.07129Z"
            fill={colors[type]}
          />
        )}
        {type === "grateful" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM17 11C17.2943 11 17.5737 11.1297 17.7637 11.3545C17.9537 11.5793 18.0354 11.8768 17.9863 12.167C17.7079 13.8146 16.849 15.3082 15.5654 16.3779C14.2884 17.4421 12.6743 18.0159 11.0127 17.999L11.0137 18C11.0091 18.0001 11.0045 17.999 11 17.999C10.9955 17.999 10.9909 18.0001 10.9863 18V17.999C9.32506 18.0157 7.71132 17.4419 6.43457 16.3779C5.151 15.3082 4.29208 13.8145 4.01367 12.167C3.96465 11.8768 4.04633 11.5793 4.23633 11.3545C4.42633 11.1297 4.70568 11 5 11H17ZM6.33496 13C6.64384 13.7077 7.1132 14.3404 7.71484 14.8418C8.63186 15.606 9.79276 16.0167 10.9863 16C10.9954 15.9999 11.0046 15.9999 11.0137 16C12.2072 16.0167 13.3681 15.606 14.2852 14.8418C14.8868 14.3404 15.3562 13.7077 15.665 13H6.33496ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
      </svg>
    </div>
  );
}

function SentimentLegend({ color, label }: { color: string; label: string }) {
  // Convert Tailwind color class to actual color
  const colorMap: Record<string, string> = {
    "orange-500": "#EA580C",
    "red-600": "#B91C1C",
    "stone-400": "#A8A29E",
    "emerald-500": "#10B981",
    "teal-400": "#2DD4BF",
  };
  const actualColor = colorMap[color] || color;

  return (
    <div className="flex items-center gap-3">
      <div
        className="w-4 h-4 rounded-full border-4 bg-background"
        style={{ borderColor: actualColor }}
      ></div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

// FR4: Analysis Status Badge Component
function AnalysisStatusBadge({ processState }: { processState: string }) {
  // Normalize processState to standard status values
  const getStatus = (
    state: string
  ): "queued" | "processing" | "done" | "failed" => {
    const normalized = state.toLowerCase();
    if (normalized.includes("queued")) return "queued";
    if (
      normalized.includes("processing") ||
      normalized.includes("in_progress") ||
      normalized.includes("in-progress")
    )
      return "processing";
    if (normalized.includes("failed") || normalized.includes("error"))
      return "failed";
    return "done"; // Default to done
  };

  const status = getStatus(processState);
  const statusLabels: Record<string, string> = {
    queued: "Queued",
    processing: "Processing",
    done: "Completed",
    failed: "Failed",
  };

  const statusColors: Record<string, string> = {
    queued:
      "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800",
    processing:
      "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800",
    done: "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800",
    failed:
      "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800",
  };

  return (
    <Badge variant="outline" className={`${statusColors[status]} font-normal`}>
      Analysis: {statusLabels[status]}
    </Badge>
  );
}

// FR4: Speaker Label Component with Fallback
function SpeakerLabel({
  speaker,
  turnIndex,
}: {
  speaker: string;
  turnIndex: number;
}) {
  // Check if speaker is "Agent" or "Customer" (case-insensitive)
  const normalizedSpeaker = speaker?.trim() || "";
  const isAgentOrCustomer =
    normalizedSpeaker === "Agent" ||
    normalizedSpeaker === "Customer" ||
    normalizedSpeaker.toLowerCase() === "agent" ||
    normalizedSpeaker.toLowerCase() === "customer";

  if (isAgentOrCustomer) {
    // Return capitalized version for consistency
    const displayLabel =
      normalizedSpeaker.charAt(0).toUpperCase() +
      normalizedSpeaker.slice(1).toLowerCase();
    return (
      <div className="text-sm text-foreground line-clamp-1">{displayLabel}</div>
    );
  }

  // Fallback to Speaker A/B when labels are unavailable
  // Use turnIndex to determine speaker (even = A, odd = B)
  const speakerLabel = turnIndex % 2 === 0 ? "Speaker A" : "Speaker B";

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-sm text-foreground line-clamp-1 cursor-help">
            {speakerLabel}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>Labels unavailable</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function AnomalyBadge({ type }: { type: "moderate" | "critical" }) {
  if (type === "moderate") {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-amber-400">
        <svg className="w-4 h-4" viewBox="0 0 15 15" fill="none">
          <path
            d="M7.33301 0C11.383 0 14.6668 3.28307 14.667 7.33301C14.667 11.3831 11.3831 14.667 7.33301 14.667C3.28307 14.6668 0 11.383 0 7.33301C0.000175678 3.28318 3.28318 0.000175681 7.33301 0ZM7.33301 9.33301C6.96497 9.33318 6.66699 9.63192 6.66699 10C6.66699 10.3681 6.96497 10.6668 7.33301 10.667H7.33984C7.70803 10.667 8.00684 10.3682 8.00684 10C8.00684 9.63181 7.70803 9.33301 7.33984 9.33301H7.33301ZM7.33301 4C6.96497 4.00018 6.66699 4.29891 6.66699 4.66699V7.33301C6.66699 7.70109 6.96497 7.99982 7.33301 8C7.7012 8 8 7.7012 8 7.33301V4.66699C8 4.2988 7.7012 4 7.33301 4Z"
            fill="#FC8600"
          />
        </svg>
        <span className="text-xs font-medium text-amber-600 leading-3">
          Moderate
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-red-500">
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
        <g clipPath="url(#clip0)">
          <path
            d="M7.99951 0.666687C12.0495 0.666687 15.3333 3.94976 15.3335 7.99969C15.3335 12.0498 12.0496 15.3337 7.99951 15.3337C3.94957 15.3335 0.666504 12.0497 0.666504 7.99969C0.66668 3.94986 3.94968 0.666863 7.99951 0.666687ZM5.3335 7.33368C4.96542 7.33368 4.66668 7.63165 4.6665 7.99969C4.6665 8.36788 4.96531 8.66669 5.3335 8.66669H10.6665C11.0347 8.66669 11.3335 8.36788 11.3335 7.99969C11.3333 7.63165 11.0346 7.33368 10.6665 7.33368H5.3335Z"
            fill="#EC221F"
          />
        </g>
        <defs>
          <clipPath id="clip0">
            <rect width="16" height="16" fill="white" />
          </clipPath>
        </defs>
      </svg>
      <span className="text-xs font-medium text-red-600 leading-3">
        Critical
      </span>
    </div>
  );
}
