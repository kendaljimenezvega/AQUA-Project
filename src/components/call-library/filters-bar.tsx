import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCallStore } from "@/store/useCallStore";

/**
 * Convert UI date filter to dateFrom/dateTo range
 */
function convertDateFilterToRange(value: string): {
  from?: string;
  to?: string;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  switch (value) {
    case "today": {
      const todayStr = today.toISOString().split("T")[0];
      return { from: todayStr, to: todayStr };
    }
    case "yesterday": {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      return { from: yesterdayStr, to: yesterdayStr };
    }
    case "week": {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekAgoStr = weekAgo.toISOString().split("T")[0];
      const todayStr = today.toISOString().split("T")[0];
      return { from: weekAgoStr, to: todayStr };
    }
    case "month": {
      const monthAgo = new Date(today);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      const monthAgoStr = monthAgo.toISOString().split("T")[0];
      const todayStr = today.toISOString().split("T")[0];
      return { from: monthAgoStr, to: todayStr };
    }
    case "all":
    default:
      return {}; // No date filter
  }
}

/**
 * Convert UI flag filter to BFF format
 */
function convertFlagFilterToBFF(
  value: string
): "high" | "medium" | "low" | undefined {
  switch (value) {
    case "critical":
      return "high";
    case "warning":
      return "medium";
    case "good":
      return "low";
    case "all":
    default:
      return undefined;
  }
}

export function FiltersBar() {
  const { filters, updateFilter } = useCallStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [flagFilter, setFlagFilter] = useState("all");
  const [scoreFilter, setScoreFilter] = useState("all");

  // Note: Search input is displayed per Figma design but not connected to API
  // API does not currently support full-text search parameter

  // Initialize from store filters
  useEffect(() => {
    if (filters.date_from || filters.date_to) {
      // Determine which date filter matches current filters
      // For simplicity, default to "all" if dates are set
      setDateFilter("all");
    }
    if (filters.flagged) {
      // Map BFF flagged back to UI format
      const flagMap: Record<string, string> = {
        high: "critical",
        medium: "warning",
        low: "good",
      };
      setFlagFilter(flagMap[filters.flagged] || "all");
    } else {
      setFlagFilter("all");
    }
  }, [filters.date_from, filters.date_to, filters.flagged]);

  return (
    <div className="flex items-center self-stretch gap-4 flex-wrap">
      {/* Search Input - First */}
      {/* Note: Displayed per Figma design but not connected to API (no search parameter support) */}
      <div className="w-[464px] inline-flex justify-start items-center gap-1">
        <div className="flex-1 h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex justify-between items-center">
          <input
            type="text"
            placeholder="Search by ID, Agent, Keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 justify-start text-muted-foreground text-sm font-normal font-['Inter'] leading-5 bg-transparent border-0 outline-0 placeholder:text-muted-foreground"
            disabled={false} // Keep enabled for UI consistency, but search won't work
            title="Search functionality not yet available - API does not support search parameter"
          />
          <div className="size-6 relative overflow-hidden flex items-center justify-center">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Date Filter - Second */}
      <div className="flex-shrink-0">
        <Select
          value={dateFilter}
          onValueChange={(value: string) => {
            setDateFilter(value);
            const dateRange = convertDateFilterToRange(value);
            if (dateRange.from) {
              updateFilter("date_from", dateRange.from);
            } else {
              updateFilter("date_from", undefined);
            }
            if (dateRange.to) {
              updateFilter("date_to", dateRange.to);
            } else {
              updateFilter("date_to", undefined);
            }
          }}
        >
          <SelectTrigger className="w-[140px] h-10">
            <SelectValue placeholder="Today" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Flag Filter - Third */}
      <div className="flex-shrink-0">
        <Select
          value={flagFilter}
          onValueChange={(value: string) => {
            setFlagFilter(value);
            const bffFlag = convertFlagFilterToBFF(value);
            updateFilter("flagged", bffFlag);
          }}
        >
          <SelectTrigger className="w-[140px] h-10">
            <SelectValue placeholder="All Flags" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Flags</SelectItem>
            <SelectItem value="good">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 relative">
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
                <span>Good</span>
              </div>
            </SelectItem>
            <SelectItem value="warning">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 relative">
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
                <span>Warning</span>
              </div>
            </SelectItem>
            <SelectItem value="critical">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 relative">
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
                <span>Critical</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Score Filter - Fourth */}
      <div className="flex-shrink-0">
        <Select value={scoreFilter} onValueChange={setScoreFilter}>
          <SelectTrigger className="w-[140px] h-10">
            <SelectValue placeholder="Score" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Scores</SelectItem>
            <SelectItem value="high">High (80-100)</SelectItem>
            <SelectItem value="medium">Medium (60-79)</SelectItem>
            <SelectItem value="low">Low (0-59)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
