import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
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
    }
  }, []); // Only on mount

  return (
    <div className="flex items-center self-stretch gap-4 flex-wrap">
      {/* Search Input */}
      <div className="relative flex-1 min-w-[300px]">
        <Input
          type="text"
          placeholder="Search by ID, Agent, Keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-10 h-10"
        />
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
      </div>

      {/* Today Filter */}
      <div className="flex-shrink-0">
        <Select
          value={dateFilter}
          onValueChange={(value) => {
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

      {/* All Flags Filter */}
      <div className="flex-shrink-0">
        <Select
          value={flagFilter}
          onValueChange={(value) => {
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
            <SelectItem value="good">Good</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Score Filter */}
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
