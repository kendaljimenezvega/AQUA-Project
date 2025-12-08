import { useNavigate } from "react-router-dom";
import {
  SentimentIcon,
  sentimentConfig,
} from "@/components/common/SentimentIcon";
import { ROUTES } from "@/constants/routes";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCallStore } from "@/store/useCallStore";
import { useProfileStore } from "@/store/profileStore";
import type { CallRecord } from "@/lib/call-mappers";
import { ChevronUp, ChevronDown, Pause } from "lucide-react";
import { useState } from "react";

/**
 * Format duration in seconds to MM:SS format
 */
function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "-";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
}

type FlagType = "Good" | "Warning" | "Critical";

type SentimentType = "Happy" | "Sad" | "Calm" | "Grateful" | "Upset";

type ColumnId =
  | "callId"
  | "dateTime"
  | "agent"
  | "company"
  | "project"
  | "duration"
  | "aiScore"
  | "flag"
  | "sentiment"
  | "finalScore"
  | "actions";

const DEFAULT_COLUMN_ORDER: ColumnId[] = [
  "callId",
  "dateTime",
  "agent",
  "company",
  "project",
  "duration",
  "aiScore",
  "flag",
  "sentiment",
  "finalScore",
  "actions",
];

export function CallsTable({
  filteredCalls,
  onPlayClick,
  playingCallId,
}: {
  filteredCalls?: CallRecord[];
  onPlayClick?: (call: CallRecord) => void;
  playingCallId?: string | null;
}) {
  const navigate = useNavigate();
  const { calls, filters, updateFilter } = useCallStore();
  const selectedProfile = useProfileStore((state) => state.selectedProfile);
  const [columnOrder, setColumnOrder] =
    useState<ColumnId[]>(DEFAULT_COLUMN_ORDER);
  const [draggedColumnId, setDraggedColumnId] = useState<ColumnId | null>(null);
  const [draggedOverColumnId, setDraggedOverColumnId] =
    useState<ColumnId | null>(null);
  // Internal state for row expansion when onPlayClick is not provided
  const [internalPlayingCallId, setInternalPlayingCallId] = useState<
    string | null
  >(null);

  // FR3: Read-only mode for Viewer/Tenant Admin
  const isReadOnly =
    selectedProfile?.id === "viewer" || selectedProfile?.id === "tenant-admin";

  // Use filtered calls if provided, otherwise use calls from store, cast to CallRecord[] for type compatibility
  const callsData = (filteredCalls ?? calls) as unknown as CallRecord[];

  // Use external playingCallId if provided, otherwise use internal state
  const activePlayingCallId =
    playingCallId !== undefined ? playingCallId : internalPlayingCallId;

  // Determine if audio is playing - if using external state, we can't track it internally
  // For internal state, assume playing if callId is set
  const isPlaying =
    playingCallId !== undefined
      ? activePlayingCallId !== null // External state - assume playing if callId is set
      : activePlayingCallId !== null; // Internal state - playing if callId is set

  const handleRowClick = (callId: string) => {
    // FR3: Read-only mode - allow navigation but disable actions
    navigate(ROUTES.CALL_DETAIL(callId));
  };

  const handlePlayClick = (e: React.MouseEvent, call: CallRecord) => {
    e.stopPropagation();
    if (onPlayClick) {
      onPlayClick(call);
    } else {
      // Internal state management when onPlayClick is not provided
      if (internalPlayingCallId === call.callId) {
        setInternalPlayingCallId(null);
      } else {
        setInternalPlayingCallId(call.callId);
      }
    }
  };

  const handleSort = (
    column: "dateTime" | "score" | "flag" | "company" | "project" | "agent"
  ) => {
    const currentSortBy = filters.sortBy;
    const currentSortOrder = filters.sortOrder;

    if (currentSortBy === column) {
      // Toggle order: asc -> desc -> none -> asc
      if (currentSortOrder === "asc") {
        updateFilter("sortOrder", "desc");
      } else if (currentSortOrder === "desc") {
        // Remove sort
        updateFilter("sortBy", undefined);
        updateFilter("sortOrder", undefined);
      } else {
        updateFilter("sortOrder", "asc");
      }
    } else {
      // New column, start with asc
      updateFilter("sortBy", column);
      updateFilter("sortOrder", "asc");
    }
  };

  const getSortIcon = (
    column: "dateTime" | "score" | "flag" | "company" | "project" | "agent"
  ) => {
    if (filters.sortBy !== column) {
      return null;
    }
    if (filters.sortOrder === "asc") {
      return <ChevronUp className="w-4 h-4" />;
    }
    if (filters.sortOrder === "desc") {
      return <ChevronDown className="w-4 h-4" />;
    }
    return null;
  };

  const getAriaSort = (
    column: "dateTime" | "score" | "flag" | "company" | "project" | "agent"
  ): "ascending" | "descending" | "none" => {
    if (filters.sortBy !== column) {
      return "none";
    }
    if (filters.sortOrder === "asc") {
      return "ascending";
    }
    if (filters.sortOrder === "desc") {
      return "descending";
    }
    return "none";
  };

  const getAriaLabel = (
    column: "dateTime" | "score" | "flag" | "company" | "project" | "agent"
  ): string => {
    const labels: Record<string, string> = {
      dateTime: "Sort by date and time",
      agent: "Sort by agent",
      company: "Sort by company",
      project: "Sort by project",
      score: "Sort by AI score",
      flag: "Sort by flag",
    };
    return labels[column] || `Sort by ${column}`;
  };

  const handleDragStart = (e: React.DragEvent, columnId: ColumnId) => {
    setDraggedColumnId(columnId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", columnId);
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.5";
    }
  };

  const handleDragOver = (e: React.DragEvent, columnId: ColumnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggedColumnId && draggedColumnId !== columnId) {
      setDraggedOverColumnId(columnId);
    }
  };

  const handleDragLeave = () => {
    setDraggedOverColumnId(null);
  };

  const handleDrop = (e: React.DragEvent, targetColumnId: ColumnId) => {
    e.preventDefault();
    setDraggedOverColumnId(null);

    if (!draggedColumnId || draggedColumnId === targetColumnId) {
      setDraggedColumnId(null);
      return;
    }

    const newOrder = [...columnOrder];
    const draggedIndex = newOrder.indexOf(draggedColumnId);
    const targetIndex = newOrder.indexOf(targetColumnId);

    newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, draggedColumnId);

    setColumnOrder(newOrder);
    setDraggedColumnId(null);
  };

  const handleDragEnd = () => {
    setDraggedColumnId(null);
    setDraggedOverColumnId(null);
    document.querySelectorAll("th").forEach((th) => {
      if (th instanceof HTMLElement) {
        th.style.opacity = "1";
      }
    });
  };

  // Helper to render column header with drag support
  const renderColumnHeader = (columnId: ColumnId) => {
    const isDragging = draggedColumnId === columnId;
    const isDraggedOver = draggedOverColumnId === columnId;
    const dragProps = {
      draggable: true,
      onDragStart: (e: React.DragEvent) => handleDragStart(e, columnId),
      onDragOver: (e: React.DragEvent) => handleDragOver(e, columnId),
      onDragLeave: handleDragLeave,
      onDrop: (e: React.DragEvent) => handleDrop(e, columnId),
      onDragEnd: handleDragEnd,
    };

    const dragClasses = `cursor-grab active:cursor-grabbing ${
      isDragging ? "opacity-50" : ""
    } ${isDraggedOver ? "bg-muted/70 border-l-2 border-l-primary" : ""}`;

    switch (columnId) {
      case "callId":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            className={`min-w-[60px] w-[60px] py-2 px-2 ${dragClasses}`}
          >
            <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              ID
            </div>
          </TableHead>
        );
      case "dateTime":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            role="button"
            tabIndex={0}
            aria-label={getAriaLabel("dateTime")}
            aria-sort={getAriaSort("dateTime")}
            onClick={() => handleSort("dateTime")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort("dateTime");
              }
            }}
            className={`min-w-[120px] w-[120px] py-2 px-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${dragClasses}`}
          >
            <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Date / Time
              {getSortIcon("dateTime")}
            </div>
          </TableHead>
        );
      case "agent":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            role="button"
            tabIndex={0}
            aria-label={getAriaLabel("agent")}
            aria-sort={getAriaSort("agent")}
            onClick={() => handleSort("agent")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort("agent");
              }
            }}
            className={`min-w-[120px] w-[120px] py-2 px-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hidden md:table-cell ${dragClasses}`}
          >
            <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Agent
              {getSortIcon("agent")}
            </div>
          </TableHead>
        );
      case "company":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            role="button"
            tabIndex={0}
            aria-label={getAriaLabel("company")}
            aria-sort={getAriaSort("company")}
            onClick={() => handleSort("company")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort("company");
              }
            }}
            className={`min-w-[130px] w-[130px] py-2 px-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hidden md:table-cell ${dragClasses}`}
          >
            <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Company
              {getSortIcon("company")}
            </div>
          </TableHead>
        );
      case "project":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            role="button"
            tabIndex={0}
            aria-label={getAriaLabel("project")}
            aria-sort={getAriaSort("project")}
            onClick={() => handleSort("project")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort("project");
              }
            }}
            className={`min-w-[130px] w-[130px] py-2 px-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hidden md:table-cell ${dragClasses}`}
          >
            <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Project
              {getSortIcon("project")}
            </div>
          </TableHead>
        );
      case "duration":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            className={`min-w-[80px] w-[80px] py-2 px-2 hidden md:table-cell ${dragClasses}`}
          >
            <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Duration
            </div>
          </TableHead>
        );
      case "aiScore":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            role="button"
            tabIndex={0}
            aria-label={getAriaLabel("score")}
            aria-sort={getAriaSort("score")}
            onClick={() => handleSort("score")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort("score");
              }
            }}
            className={`min-w-[75px] w-[75px] py-2 px-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hidden md:table-cell ${dragClasses}`}
          >
            <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              AI Score
              {getSortIcon("score")}
            </div>
          </TableHead>
        );
      case "flag":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            role="button"
            tabIndex={0}
            aria-label={getAriaLabel("flag")}
            aria-sort={getAriaSort("flag")}
            onClick={() => handleSort("flag")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort("flag");
              }
            }}
            className={`min-w-[90px] w-[90px] py-2 px-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${dragClasses}`}
          >
            <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Flag
              {getSortIcon("flag")}
            </div>
          </TableHead>
        );
      case "sentiment":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            className={`min-w-[90px] w-[90px] py-2 px-2 hidden sm:table-cell ${dragClasses}`}
          >
            <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Sentiment
            </div>
          </TableHead>
        );
      case "finalScore":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            role="button"
            tabIndex={0}
            aria-label="Sort by final score"
            aria-sort={getAriaSort("score")}
            onClick={() => handleSort("score")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSort("score");
              }
            }}
            className={`min-w-[100px] w-[100px] py-2 px-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${dragClasses}`}
          >
            <div className="flex items-center gap-1 text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
              Final Score
              {getSortIcon("score")}
            </div>
          </TableHead>
        );
      case "actions":
        return (
          <TableHead
            key={columnId}
            {...dragProps}
            className={`min-w-[100px] w-[100px] py-2 px-2 ${dragClasses}`}
          >
            <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap text-center">
              Actions
            </div>
          </TableHead>
        );
      default:
        return null;
    }
  };

  // Helper to render column cell
  const renderColumnCell = (columnId: ColumnId, call: CallRecord) => {
    switch (columnId) {
      case "callId": {
        // US27: Show alert icon for critical calls (only for QC and Supervisor)
        const isCritical = call.isCritical === true;
        const canSeeCritical =
          selectedProfile?.id === "qc" || selectedProfile?.id === "supervisor";
        const showCriticalIcon = isCritical && canSeeCritical;

        return (
          <TableCell key={columnId} className="py-2 px-2">
            <div className="flex items-center gap-2">
              {showCriticalIcon && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className="flex items-center cursor-pointer"
                        role="button"
                        tabIndex={0}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-label="Critical call - Action required"
                          className="flex-shrink-0"
                        >
                          <path
                            d="M12 1C18.0751 1 23 5.92487 23 12C23 18.0751 18.0751 23 12 23C5.92487 23 1 18.0751 1 12C1 5.92487 5.92487 1 12 1ZM12 15C11.4477 15 11 15.4477 11 16C11 16.5523 11.4477 17 12 17H12.0098C12.5621 17 13.0098 16.5523 13.0098 16C13.0098 15.4477 12.5621 15 12.0098 15H12ZM12 7C11.4477 7 11 7.44772 11 8V12C11 12.5523 11.4477 13 12 13C12.5523 13 13 12.5523 13 12V8C13 7.44772 12.5523 7 12 7Z"
                            fill="#FF0000"
                          />
                        </svg>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent className="bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800">
                      <p className="text-foreground">Action required</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                {call.id}
              </div>
            </div>
          </TableCell>
        );
      }
      case "dateTime":
        return (
          <TableCell key={columnId} className="py-2 px-2">
            <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
              {call.dateTime}
            </div>
          </TableCell>
        );
      case "agent":
        return (
          <TableCell key={columnId} className="py-2 px-2 hidden md:table-cell">
            <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
              {call.agent}
            </div>
          </TableCell>
        );
      case "company":
        return (
          <TableCell key={columnId} className="py-2 px-2 hidden md:table-cell">
            <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
              {call.company}
            </div>
          </TableCell>
        );
      case "project":
        return (
          <TableCell key={columnId} className="py-2 px-2 hidden md:table-cell">
            <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
              {call.project}
            </div>
          </TableCell>
        );
      case "duration":
        return (
          <TableCell key={columnId} className="py-2 px-2 hidden md:table-cell">
            <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
              {formatDuration(call.duration)}
            </div>
          </TableCell>
        );
      case "aiScore":
        return (
          <TableCell key={columnId} className="py-2 px-2 hidden md:table-cell">
            <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
              {call.aiScore ?? "-"}
            </div>
          </TableCell>
        );
      case "flag":
        return (
          <TableCell key={columnId} className="py-2 px-2">
            <FlagBadge flag={call.flag} />
          </TableCell>
        );
      case "sentiment":
        return (
          <TableCell key={columnId} className="py-2 px-2 hidden sm:table-cell">
            <SentimentBadge sentiment={call.sentiment} />
          </TableCell>
        );
      case "finalScore":
        return (
          <TableCell
            key={columnId}
            className="py-2 px-2"
            onClick={(e) => {
              if (!call.isOverridden) {
                e.stopPropagation();
                handleRowClick(call.callId);
              }
            }}
          >
            <FinalScoreCell call={call} />
          </TableCell>
        );
      case "actions":
        return (
          <TableCell
            key={columnId}
            className="py-2 px-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center items-center gap-2">
              <button
                type="button"
                onClick={(e) => handlePlayClick(e, call)}
                disabled={isReadOnly}
                className="p-1 hover:bg-muted rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={
                  activePlayingCallId === call.callId && isPlaying
                    ? "Pause audio"
                    : "Play audio"
                }
              >
                {activePlayingCallId === call.callId && isPlaying ? (
                  <Pause className="w-6 h-6 text-muted-foreground" />
                ) : (
                  <svg
                    className="w-6 h-6"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-muted-foreground"
                    />
                    <path
                      d="M10 8L16 12L10 16V8Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-muted-foreground"
                    />
                  </svg>
                )}
              </button>
              {/* PRD FR3: Review transcription action */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`${ROUTES.CALL_DETAIL(call.callId)}?tab=transcript`);
                }}
                disabled={isReadOnly}
                className="p-1 hover:bg-muted rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Review transcription"
              >
                <svg
                  className="w-6 h-6"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  />
                  <path
                    d="M14 2V8H20"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  />
                  <path
                    d="M16 13H8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  />
                  <path
                    d="M16 17H8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  />
                  <path
                    d="M10 9H9H8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  />
                </svg>
              </button>
            </div>
          </TableCell>
        );
      default:
        return null;
    }
  };

  return (
    <TooltipProvider>
      <div
        className="flex items-start self-stretch overflow-x-auto md:overflow-x-visible -mx-4 sm:mx-0"
        data-testid="calls-table"
      >
        <div className="min-w-full md:min-w-0 md:w-full px-4 sm:px-0">
          <Table className="w-full">
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b border-border">
                {columnOrder.map((columnId) => renderColumnHeader(columnId))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {callsData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columnOrder.length}
                    className="py-12 text-center"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="text-muted-foreground text-base font-medium">
                        No calls match the selected filters
                      </div>
                      <div className="text-muted-foreground text-sm">
                        Try adjusting your filter criteria
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                callsData.map((call, idx) => {
                  // US27: Track critical calls for icon display (only for QC and Supervisor)
                  const isCritical = call.isCritical === true;
                  const canSeeCritical =
                    selectedProfile?.id === "qc" ||
                    selectedProfile?.id === "supervisor";
                  const showCriticalIcon = isCritical && canSeeCritical;
                  return (
                    <TableRow
                      key={call.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`View details for call ${
                        call.callId || call.id
                      }${showCriticalIcon ? " - Critical" : ""}`}
                      data-call-row
                      data-critical={showCriticalIcon ? "true" : "false"}
                      className={`hover:bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                        idx < callsData.length - 1
                          ? "border-b border-border"
                          : ""
                      }`}
                      onClick={() => handleRowClick(call.callId)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleRowClick(call.callId);
                        }
                      }}
                    >
                      {columnOrder.map((columnId) =>
                        renderColumnCell(columnId, call)
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </TooltipProvider>
  );
}

function FlagBadge({ flag }: { flag: FlagType | null }) {
  if (!flag) {
    return (
      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
        -
      </div>
    );
  }

  const config = {
    Good: {
      svg: (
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
      ),
    },
    Warning: {
      svg: (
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
      ),
    },
    Critical: {
      svg: (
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
      ),
    },
  };

  return (
    <div className="flex items-center gap-1.5">
      {config[flag].svg}
      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
        {flag}
      </div>
    </div>
  );
}

function SentimentBadge({ sentiment }: { sentiment: SentimentType | null }) {
  if (!sentiment) {
    return (
      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
        -
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <SentimentIcon type={sentiment} color={sentimentConfig[sentiment].bg} />
      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
        {sentiment}
      </div>
    </div>
  );
}

function FinalScoreCell({ call }: { call: CallRecord }) {
  if (call.status === "processing") {
    return (
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 relative">
          <svg
            className="absolute left-0.5 top-0.5"
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11 16C11.5523 16 12 16.4477 12 17V21C12 21.5523 11.5523 22 11 22C10.4477 22 10 21.5523 10 21V17C10 16.4477 10.4477 16 11 16ZM6.05273 14.5332C6.44326 14.1427 7.07628 14.1427 7.4668 14.5332C7.85727 14.9237 7.85727 15.5568 7.4668 15.9473L4.63672 18.7773C4.24618 19.1676 3.61309 19.1677 3.22266 18.7773C2.83225 18.3869 2.83243 17.7538 3.22266 17.3633L6.05273 14.5332ZM14.5332 14.5332C14.9237 14.1427 15.5567 14.1427 15.9473 14.5332L18.7773 17.3633C19.1676 17.7538 19.1678 18.3869 18.7773 18.7773C18.3869 19.1678 17.7538 19.1676 17.3633 18.7773L14.5332 15.9473C14.1427 15.5567 14.1427 14.9237 14.5332 14.5332ZM5 10C5.55228 10 6 10.4477 6 11C6 11.5523 5.55228 12 5 12H1C0.447715 12 0 11.5523 0 11C0 10.4477 0.447715 10 1 10H5ZM21 10C21.5523 10 22 10.4477 22 11C22 11.5523 21.5523 12 21 12H17C16.4477 12 16 11.5523 16 11C16 10.4477 16.4477 10 17 10H21ZM3.22266 3.22266C3.61308 2.83224 4.24617 2.83244 4.63672 3.22266L7.4668 6.05273C7.85724 6.44326 7.85728 7.0763 7.4668 7.4668C7.0763 7.8573 6.44326 7.85724 6.05273 7.4668L3.22266 4.63672C2.83243 4.24617 2.83223 3.61308 3.22266 3.22266ZM17.3633 3.22266C17.7538 2.83245 18.3869 2.83228 18.7773 3.22266C19.1677 3.61308 19.1676 4.24618 18.7773 4.63672L15.9473 7.4668C15.5568 7.85727 14.9237 7.85727 14.5332 7.4668C14.1427 7.07628 14.1427 6.44325 14.5332 6.05273L17.3633 3.22266ZM11 0C11.5523 0 12 0.447715 12 1V5C12 5.55228 11.5523 6 11 6C10.4477 6 10 5.55228 10 5V1C10 0.447715 10.4477 0 11 0Z"
              fill="currentColor"
              className="text-foreground"
            />
          </svg>
        </div>
        <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
          Processing
        </div>
      </div>
    );
  }

  if (call.finalScore === null) {
    return (
      <div className="flex flex-col gap-0.5">
        <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
          -
        </div>
        <div className="text-muted-foreground font-inter text-xs font-normal leading-4 tracking-0">
          Source: AI
        </div>
      </div>
    );
  }

  const getScoreIcon = (score: number, _isOverridden: boolean = false) => {
    if (score >= 80) {
      return (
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
              d="M10 0C12.6522 0 15.1959 1.05335 17.0713 2.92871C18.9467 4.80407 20 7.34784 20 10C20 11.3132 19.7418 12.6139 19.2393 13.8271C18.7367 15.0404 17.9998 16.1427 17.0713 17.0713C16.1427 17.9998 15.0404 18.7367 13.8271 19.2393C12.6139 19.7418 11.3132 20 10 20C8.68678 20 7.38611 19.7418 6.17285 19.2393C4.95964 18.7367 3.85727 17.9998 2.92871 17.0713C2.00015 16.1427 1.26329 15.0404 0.760742 13.8271C0.258195 12.6139 -1.76118e-08 11.3132 0 10C3.95203e-08 7.34784 1.05335 4.80407 2.92871 2.92871C4.80407 1.05335 7.34784 0 10 0ZM13.707 7.29297C13.3165 6.90246 12.6835 6.90248 12.293 7.29297L9 10.5859L7.70703 9.29297C7.31652 8.90246 6.6835 8.90248 6.29297 9.29297C5.90244 9.68349 5.90244 10.3165 6.29297 10.707L8.29297 12.707C8.6835 13.0975 9.31652 13.0975 9.70703 12.707L13.707 8.70703C14.0975 8.31652 14.0975 7.68348 13.707 7.29297Z"
              fill="#009951"
            />
          </svg>
        </div>
      );
    }
    if (score >= 65) {
      return (
        <svg
          className="w-6 h-6"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_107_33503)">
            <path
              d="M12 1C18.0751 1 23 5.92487 23 12C23 18.0751 18.0751 23 12 23C5.92487 23 1 18.0751 1 12C1 5.92487 5.92487 1 12 1ZM8 11C7.44772 11 7 11.4477 7 12C7 12.5523 7.44772 13 8 13H16C16.5523 13 17 12.5523 17 12C17 11.4477 16.5523 11 16 11H8Z"
              fill="#EC221F"
            />
          </g>
          <defs>
            <clipPath id="clip0_107_33503">
              <rect width="24" height="24" fill="white" />
            </clipPath>
          </defs>
        </svg>
      );
    }
    return (
      <svg
        className="w-6 h-6"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11.9899 1.98608C12.5206 1.98608 13.0421 2.12711 13.5006 2.39429C13.958 2.66084 14.3367 3.04349 14.5983 3.50366L22.5963 17.4998L22.6891 17.6736C22.8919 18.085 22.9975 18.5384 22.9977 18.9988C22.9978 19.5251 22.8602 20.0428 22.5973 20.4988C22.3344 20.9547 21.9553 21.3329 21.4996 21.5964C21.044 21.8599 20.5269 21.9992 20.0006 21.9998H3.99964V21.9988C3.47399 22.0019 2.95673 21.868 2.49964 21.6082C2.03982 21.3468 1.65677 20.9683 1.39027 20.5115C1.1239 20.0547 0.983234 19.5354 0.982063 19.0066C0.980914 18.4791 1.1193 17.9608 1.38245 17.5037L9.38148 3.50366C9.64307 3.04334 10.0226 2.66087 10.4801 2.39429C10.9385 2.12722 11.4593 1.98612 11.9899 1.98608ZM11.9899 3.98608C11.8132 3.98612 11.6396 4.03294 11.4869 4.12183C11.3341 4.21089 11.207 4.33902 11.1198 4.49292L11.1188 4.49585L3.11878 18.4958L3.11585 18.4998C3.02769 18.6524 2.98167 18.8264 2.98206 19.0027C2.98252 19.1787 3.0292 19.3516 3.11781 19.5037C3.20664 19.6559 3.33465 19.7828 3.48792 19.8699C3.64109 19.9569 3.8147 20.0013 3.99085 19.9998H19.9987C20.1741 19.9996 20.3468 19.9537 20.4987 19.866C20.6504 19.7782 20.7763 19.6516 20.8639 19.4998C20.9515 19.3478 20.9977 19.1752 20.9977 18.9998C20.9976 18.8243 20.9516 18.6517 20.8639 18.4998L20.8619 18.4958L12.8619 4.49585L12.86 4.49292C12.7728 4.3391 12.6465 4.21086 12.4938 4.12183C12.3409 4.03277 12.1668 3.98608 11.9899 3.98608Z"
          fill="#FC8600"
        />
        <path
          d="M11 13V9C11 8.44772 11.4477 8 12 8C12.5523 8 13 8.44772 13 9V13C13 13.5523 12.5523 14 12 14C11.4477 14 11 13.5523 11 13Z"
          fill="#FC8600"
        />
        <path
          d="M12.0098 16C12.5621 16 13.0098 16.4477 13.0098 17C13.0098 17.5523 12.5621 18 12.0098 18H12C11.4477 18 11 17.5523 11 17C11 16.4477 11.4477 16 12 16H12.0098Z"
          fill="#FC8600"
        />
      </svg>
    );
  };

  if (call.isOverridden && call.overrideInfo) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className="flex flex-col gap-0.5 cursor-help"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5">
                <div className="text-foreground font-roboto text-base font-medium leading-6 tracking-[0.5px] whitespace-nowrap">
                  {call.finalScore}
                </div>
                {getScoreIcon(call.finalScore, true)}
                <svg
                  className="w-6 h-6"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20 9H11C9.89543 9 9 9.89543 9 11V20C9 21.1046 9.89543 22 11 22H20C21.1046 22 22 21.1046 22 20V11C22 9.89543 21.1046 9 20 9Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  />
                  <path
                    d="M5 15H4C3.46957 15 2.96086 14.7893 2.58579 14.4142C2.21071 14.0391 2 13.5304 2 13V4C2 3.46957 2.21071 2.96086 2.58579 2.58579C2.96086 2.21071 3.46957 2 4 2H13C13.5304 2 14.0391 2.21071 14.4142 2.58579C14.7893 2.96086 15 3.46957 15 4V5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  />
                </svg>
              </div>
              <div className="text-muted-foreground font-inter text-xs font-normal leading-4 tracking-0">
                {call.finalScore === call.aiScore
                  ? "Source: AI"
                  : "Source: Final"}
              </div>
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          align="center"
          className="bg-popover border border-border shadow-lg rounded-lg p-4 max-w-xs"
        >
          <div className="text-popover-foreground font-inter text-sm font-normal leading-5 tracking-0">
            <span className="font-bold">Final Score: {call.finalScore}</span>{" "}
            (Overridden)
            <br />
            AI Score: {call.aiScore} | Confidence: {call.aiConfidence}
          </div>
          <div className="flex items-center gap-1 mt-1">
            <div className="text-popover-foreground font-inter text-sm font-normal leading-5 tracking-0">
              Flag:
            </div>
            <div className="w-4 h-4 relative">
              <svg
                className="absolute left-0.5 top-0.5"
                width="13"
                height="13"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M11.334 0C12.4383 0.000176234 13.3338 0.895689 13.334 2V11.334C13.3338 12.4383 12.4383 13.3338 11.334 13.334H2C0.895689 13.3338 0.000176234 12.4383 0 11.334V2C0.000175783 0.895689 0.895689 0.000175784 2 0H11.334ZM2 1.33398C1.63207 1.33416 1.33416 1.63207 1.33398 2V11.334C1.33416 11.7019 1.63207 11.9998 2 12H11.334C11.7019 11.9998 11.9998 11.7019 12 11.334V2C11.9998 1.63207 11.7019 1.33416 11.334 1.33398H2ZM8.19531 4.8623C8.45566 4.60196 8.87832 4.60196 9.13867 4.8623C9.39872 5.12255 9.39861 5.54437 9.13867 5.80469L6.47168 8.47168C6.21139 8.73197 5.78966 8.73184 5.5293 8.47168L4.19531 7.13867C3.93496 6.87832 3.93496 6.45566 4.19531 6.19531C4.45566 5.93499 4.87833 5.93497 5.13867 6.19531L6 7.05762L8.19531 4.8623Z"
                  fill="currentColor"
                  className="text-popover-foreground"
                />
              </svg>
            </div>
            <div className="text-popover-foreground font-inter text-sm font-normal leading-5 tracking-0">
              Good
            </div>
          </div>
          <div className="text-popover-foreground font-inter text-sm font-normal leading-5 tracking-0 mt-1">
            Overridden by: {call.overrideInfo.by} ({call.overrideInfo.date})
            <br />
            Reason: &quot;{call.overrideInfo.reason}&quot;
            <br />
            Notes: {call.overrideInfo.notes}
          </div>
        </TooltipContent>
      </Tooltip>
    );
  }

  // Determine source: AI if scores are equal, Final if they differ
  // If finalScore is null, use AI. If finalScore exists, compare with aiScore
  const sourceText =
    call.finalScore === null
      ? "Source: AI"
      : call.finalScore === call.aiScore
      ? "Source: AI"
      : "Source: Final";

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-1.5">
        <div className="text-foreground font-roboto text-base font-medium leading-6 tracking-[0.5px] whitespace-nowrap">
          {call.finalScore}
        </div>
        {getScoreIcon(call.finalScore)}
        {call.hasAlert && (
          <div className="w-6 h-6 relative">
            <svg
              className="absolute left-0.5 top-0.5"
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 14C10.4477 14 10 14.4477 10 15C10 15.5523 10.4477 16 11 16H11.0098C11.5621 16 12.0098 15.5523 12.0098 15C12.0098 14.4477 11.5621 14 11.0098 14H11ZM11 6C10.4477 6 10 6.44772 10 7V11C10 11.5523 10.4477 12 11 12C11.5523 12 12 11.5523 12 11V7C12 6.44772 11.5523 6 11 6Z"
                fill="#FC8600"
              />
            </svg>
          </div>
        )}
        {call.hasCopy && (
          <svg
            className="w-6 h-6"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 9H11C9.89543 9 9 9.89543 9 11V20C9 21.1046 9.89543 22 11 22H20C21.1046 22 22 21.1046 22 20V11C22 9.89543 21.1046 9 20 9Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-muted-foreground"
            />
            <path
              d="M5 15H4C3.46957 15 2.96086 14.7893 2.58579 14.4142C2.21071 14.0391 2 13.5304 2 13V4C2 3.46957 2.21071 2.96086 2.58579 2.58579C2.96086 2.21071 3.46957 2 4 2H13C13.5304 2 14.0391 2.21071 14.4142 2.58579C14.7893 2.96086 15 3.46957 15 4V5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-muted-foreground"
            />
          </svg>
        )}
        {call.hasAI && (
          <svg
            className="w-6 h-6"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15 2V4M15 20V22M2 15H4M2 9H4M20 15H22M20 9H22M9 2V4M9 20V22M6 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V6C4 4.89543 4.89543 4 6 4ZM10 9H14C14.5523 9 15 9.44772 15 10V14C15 14.5523 14.5523 15 14 15H10C9.44772 15 9 14.5523 9 14V10C9 9.44772 9.44772 9 10 9Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-muted-foreground"
            />
          </svg>
        )}
      </div>
      <div className="text-muted-foreground font-inter text-xs font-normal leading-4 tracking-0">
        {sourceText}
      </div>
    </div>
  );
}
