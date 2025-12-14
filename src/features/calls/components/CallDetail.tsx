import { useParams, Link } from "react-router-dom";
import { useCallDetail } from "../hooks/useCallDetail";
import { useCallDetailState } from "../hooks/useCallDetailState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { CallDetailHeader } from "./CallDetailHeader";
import { CallDetailTabs } from "./CallDetailTabs";
import { SummaryTab } from "./tabs/SummaryTab";
import { TranscriptTab } from "./tabs/TranscriptTab";
import { OverridesTab } from "./tabs/OverridesTab";

export function CallDetail() {
  const { id } = useParams<{ id: string }>();
  const { call, loading, error, requestId, refetch } = useCallDetail(id || "");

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
      requestId={requestId}
    />
  );
}

function CallDetailContent({
  call: initialCall,
  requestId,
}: {
  call: Call;
  requestId: string | null;
}) {
  const state = useCallDetailState(initialCall);

  // FR4: Viewer role access check - hide call details for Viewer
  if (state.isViewer) {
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

  return (
    <div
      data-testid="call-detail"
      className="flex flex-col items-start space-y-6 bg-background min-h-screen w-full"
    >
      <CallDetailHeader
        call={state.call}
        reviewDate={state.reviewDate}
        isCritical={state.isCritical}
        canSeeCritical={state.canSeeCritical}
        hasHighSeverityFlags={state.hasHighSeverityFlags}
        effectiveScore={state.effectiveScore}
      />

      {/* Top Cards Section */}
      <div className="flex gap-5 flex-wrap lg:flex-nowrap w-full">
        {/* Call Details Card */}
        <div className="flex-1 min-w-[300px] flex items-center gap-3 p-6 rounded-md border border-border bg-card shadow-sm">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="text-sm">
              <span className="text-muted-foreground">Agent </span>
              <span className="font-bold text-foreground">
                {state.call.agentName}
              </span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Date </span>
              <span className="font-bold text-foreground">{state.date}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Duration </span>
              <span className="font-bold text-foreground">{state.duration}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Company </span>
              <span className="font-bold text-foreground">{state.company}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Project </span>
              <span className="font-bold text-foreground">{state.project}</span>
            </div>
          </div>
        </div>

        {/* Scores Card */}
        <div className="flex-1 flex items-center gap-4 p-6 bg-card rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] outline outline-1 outline-offset-[-1px] outline-border">
          <div className="flex-1 flex justify-start items-start gap-4">
            <div className="flex-1 inline-flex flex-col justify-center items-center">
              <div className="size-6 relative overflow-hidden mb-2">
                {state.flagStatus === "Good" ? (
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
                ) : state.flagStatus === "Warning" ? (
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
                Flag: {state.flagStatus}
              </div>
            </div>
            <div className="flex-1 inline-flex flex-col justify-center items-center">
              <div className="self-stretch h-6 text-center justify-start">
                <span className="text-foreground text-xl font-semibold leading-7">
                  {state.aiScore}{" "}
                </span>
                <span className="text-foreground text-xl font-normal leading-7">
                  ({state.confidence.toFixed(2)})
                </span>
              </div>
              <div className="self-stretch text-center justify-start text-primary text-sm font-normal leading-5">
                AI Score
              </div>
            </div>
            {state.isOverridden && (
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
                {state.isOverridden && (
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
                    {state.finalScore}{" "}
                  </span>
                  {state.isOverridden && (
                    <span className="text-foreground text-xl font-normal leading-7">
                      ({state.finalScore > state.aiScore ? "+" : ""}
                      {state.finalScore - state.aiScore})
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
      <CallDetailTabs
        activeTab={state.activeTab}
        setActiveTab={state.setActiveTab}
        isReadOnly={state.isReadOnly}
      />

      {/* Main Content Grid */}
      <div className="w-full">
        {state.activeTab === "summary" && (
          <SummaryTab
            call={state.call}
            aiScore={state.aiScore}
            finalScore={state.finalScore}
            confidence={state.confidence}
          />
        )}
        {state.activeTab === "transcript" && (
          <div className="flex flex-col gap-4 w-full">
            {/* Audio Player - right below transcript tab */}
            <AudioPlayer
              audioUrl={state.call.audio}
              callId={state.call.callId || state.call.id}
            />
            <TranscriptTab call={state.call} isReadOnly={state.isReadOnly} />
          </div>
        )}
        {!state.isReadOnly && state.activeTab === "overrides" && (
          <OverridesTab
            call={state.call}
            isQC={state.isQC}
            isReadOnly={state.isReadOnly}
            aiScore={state.aiScore}
            finalScore={state.finalScore}
            onFeedbackSaved={state.handleFeedbackSaved}
            onScoreOverrideSaved={state.handleScoreOverrideSaved}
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
