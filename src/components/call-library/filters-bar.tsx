import { useState, useEffect } from "react";
import { Search, ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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
 * Flag severity mapping between UI and BFF
 */
const FLAG_UI_TO_BFF_MAP: Record<string, "high" | "medium" | "low"> = {
  critical: "high",
  warning: "medium",
  good: "low",
};

const FLAG_BFF_TO_UI_MAP: Record<string, string> = {
  high: "critical",
  medium: "warning",
  low: "good",
};

export function FiltersBar() {
  const { filters, updateFilter } = useCallStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedFlags, setSelectedFlags] = useState<string[]>([]);
  const [scoreFilter, setScoreFilter] = useState("all");
  const [flagPopoverOpen, setFlagPopoverOpen] = useState(false);

  // Note: Search input is displayed per Figma design but not connected to API
  // API does not currently support full-text search parameter

  // Initialize from store filters
  useEffect(() => {
    if (filters.date_from || filters.date_to) {
      // Determine which date filter matches current filters
      // For simplicity, default to "all" if dates are set
      setDateFilter("all");
    }
    if (filters.flagged && filters.flagged.length > 0) {
      // Map BFF flagged array back to UI format
      const uiFlags = filters.flagged.map((f) => FLAG_BFF_TO_UI_MAP[f]);
      setSelectedFlags(uiFlags);
    } else {
      setSelectedFlags([]);
    }
  }, [filters.date_from, filters.date_to, filters.flagged]);

  const handleFlagToggle = (flag: string) => {
    const newFlags = selectedFlags.includes(flag)
      ? selectedFlags.filter((f) => f !== flag)
      : [...selectedFlags, flag];

    setSelectedFlags(newFlags);

    // Convert UI flags to BFF format and update filter
    const bffFlags: ("high" | "medium" | "low")[] | undefined = newFlags.length > 0
      ? newFlags.map((f) => FLAG_UI_TO_BFF_MAP[f] as "high" | "medium" | "low")
      : undefined;

    updateFilter("flagged", bffFlags);
  };

  const clearFlags = () => {
    setSelectedFlags([]);
    updateFilter("flagged", undefined);
    setFlagPopoverOpen(false);
  };

  const getFlagLabel = () => {
    if (selectedFlags.length === 0) return "All Flags";
    if (selectedFlags.length === 1) {
      const flag = selectedFlags[0];
      return flag.charAt(0).toUpperCase() + flag.slice(1);
    }
    return `${selectedFlags.length} Flags`;
  };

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

      {/* Flag Filter - Third (Checkbox List per PRD FR3) */}
      <div className="flex-shrink-0">
        <Popover open={flagPopoverOpen} onOpenChange={setFlagPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={flagPopoverOpen}
              className="w-[140px] h-10 justify-between"
            >
              <span className="truncate">{getFlagLabel()}</span>
              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-3" align="start">
            <div className="space-y-3">
              <div className="text-sm font-medium">Filter by Flag</div>

              {/* Good Flag Checkbox */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="flag-good"
                  checked={selectedFlags.includes("good")}
                  onCheckedChange={() => handleFlagToggle("good")}
                />
                <Label
                  htmlFor="flag-good"
                  className="flex items-center gap-2 text-sm font-normal cursor-pointer flex-1"
                >
                  <div className="w-5 h-5 relative flex-shrink-0">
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
                </Label>
              </div>

              {/* Warning Flag Checkbox */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="flag-warning"
                  checked={selectedFlags.includes("warning")}
                  onCheckedChange={() => handleFlagToggle("warning")}
                />
                <Label
                  htmlFor="flag-warning"
                  className="flex items-center gap-2 text-sm font-normal cursor-pointer flex-1"
                >
                  <div className="w-5 h-5 relative flex-shrink-0">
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
                </Label>
              </div>

              {/* Critical Flag Checkbox */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="flag-critical"
                  checked={selectedFlags.includes("critical")}
                  onCheckedChange={() => handleFlagToggle("critical")}
                />
                <Label
                  htmlFor="flag-critical"
                  className="flex items-center gap-2 text-sm font-normal cursor-pointer flex-1"
                >
                  <div className="w-5 h-5 relative flex-shrink-0">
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
                </Label>
              </div>

              {/* Clear Button */}
              {selectedFlags.length > 0 && (
                <div className="pt-2 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full h-8"
                    onClick={clearFlags}
                  >
                    Clear All
                  </Button>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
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
