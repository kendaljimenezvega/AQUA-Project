import { useState, useMemo, useEffect } from "react";
import {
  Phone,
  Search,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ChevronsUpDown,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAgents } from "@/features/agents/hooks/useAgents";
import { TrendIcon } from "./TrendIcon";
import type { AgentTrend } from "@/types";
import { getCalls } from "@/api/calls";
import { calculateTotalCalls, calculateFlagsFromCalls, calculateAverageScore } from "@/lib/agent-statistics";
import { CONFIG } from "@/constants/config";
import { handleApiError } from "@/api/client";
import type { CallListItem } from "@/types/call";

interface AgentDetail {
  id: string;
  name: string;
  role: string;
  assignments: number;
  timezone: string;
  timezoneDisplay: string;
  score: number;
  trend: AgentTrend;
}

function ProgressBar({ progress }: { progress: number }) {
  const getProgressColor = () => {
    if (progress >= 90) return "bg-green-500";
    if (progress >= 70) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <div className="flex-1 flex items-center gap-3">
      <div className="flex-1 h-4 relative rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={`h-4 rounded-full ${getProgressColor()}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-muted-foreground text-sm font-medium leading-5">
        {progress === 100 ? "100" : `${progress}%`}
      </div>
    </div>
  );
}

interface AgentsTabProps {
  companyId?: string;
}

export function AgentsTab({ companyId }: AgentsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );
  const pageSize = CONFIG.PAGINATION.DEFAULT_PAGE_SIZE;

  // Fetch agents from API filtered by companyId
  const { agents, loading, error } = useAgents(companyId ? { companyId } : undefined);

  // Fetch calls for statistics calculation
  const [allCalls, setAllCalls] = useState<CallListItem[]>([]);
  const [callsLoading, setCallsLoading] = useState(false);
  const [callsError, setCallsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCallsForStatistics = async () => {
      setCallsLoading(true);
      setCallsError(null);
      try {
        // Fetch all calls, optionally filtered by companyId
        const filters = companyId ? { companyId: Number(companyId) } : undefined;
        const calls = await getCalls(filters);
        setAllCalls(calls);
      } catch (err) {
        const apiError = handleApiError(err);
        setCallsError(apiError.message || "Failed to load calls for statistics");
        setAllCalls([]);
      } finally {
        setCallsLoading(false);
      }
    };

    fetchCallsForStatistics();
  }, [companyId]);

  // Transform API agents to AgentDetail format with defaults
  const agentsWithDefaults = useMemo(() => {
    return agents.map((agent): AgentDetail => ({
      id: agent.id,
      name: `${agent.firstname || ""} ${agent.lastname || ""}`.trim() || "Unknown Agent",
      role: agent.role || "Agent",
      assignments: agent.assignments || (Array.isArray(agent.project) ? agent.project.length : 0),
      timezone: agent.timezone || agent.timezoneDisplay || "N/A",
      timezoneDisplay: agent.timezoneDisplay || agent.timezone || "",
      score: agent.score ?? 0,
      trend: agent.trend || "neutral",
    }));
  }, [agents]);

  // Filter agents
  const filteredAgents = useMemo(() => {
    let filtered = [...agentsWithDefaults];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((agent) =>
        agent.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by project (simplified - would need project assignment data in real app)
    // For now, just return all if "all" is selected

    // Filter by score range
    if (scoreFilter !== "all") {
      const parts = scoreFilter.split("-");
      const min = Number(parts[0]);
      const max = parts[1] ? Number(parts[1]) : undefined;

      // Only filter if we have valid numbers
      if (!isNaN(min)) {
        filtered = filtered.filter((agent) => {
          const score = agent.score ?? 0;
          if (max === undefined || isNaN(max)) {
            return score >= min;
          }
          return score >= min && score <= max;
        });
      }
    }

    // Sort by name if sort is enabled
    if (sortDirection) {
      filtered.sort((a, b) => {
        if (sortDirection === "asc") {
          return a.name.localeCompare(b.name);
        } else {
          return b.name.localeCompare(a.name);
        }
      });
    }

    return filtered;
  }, [agentsWithDefaults, searchQuery, projectFilter, scoreFilter, sortDirection]);

  /**
   * Calculate summary statistics from actual calls data
   * Uses real API data instead of hardcoded values
   */
  const { totalCalls, flags, averageScore } = useMemo(() => {
    if (callsLoading || callsError || !allCalls || allCalls.length === 0) {
      // Fallback to agent-based average if calls not available
      const agentAvg = agentsWithDefaults.length > 0
        ? Math.round(agentsWithDefaults.reduce((sum, a) => sum + a.score, 0) / agentsWithDefaults.length)
        : 0;
      return {
        totalCalls: 0,
        flags: { good: 0, warning: 0, critical: 0 },
        averageScore: agentAvg,
      };
    }

    return {
      totalCalls: calculateTotalCalls(allCalls),
      flags: calculateFlagsFromCalls(allCalls),
      averageScore: calculateAverageScore(allCalls),
    };
  }, [allCalls, callsLoading, callsError, agentsWithDefaults]);

  // Pagination
  const totalPages = Math.ceil(filteredAgents.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedAgents = filteredAgents.slice(startIndex, endIndex);

  // Loading state
  if (loading) {
    return (
      <div className="w-full flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="w-full flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-destructive text-center">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Summary Cards */}
      <div className="w-full flex justify-start items-center gap-3">
        <Card className="flex-1 shadow-sm">
          <CardContent className="p-6 flex justify-between items-center">
            <div className="flex justify-start items-center gap-2.5">
              <div className="size-6 relative overflow-hidden">
                <Phone className="size-5 absolute left-[2.11px] top-[2px] stroke-2 stroke-black dark:stroke-foreground fill-none" />
              </div>
              <div className="text-slate-900 dark:text-foreground text-xl font-semibold leading-7">
                Total calls
              </div>
              <div className="text-slate-900 dark:text-foreground text-3xl font-semibold leading-9">
                {totalCalls}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 shadow-sm">
          <CardContent className="p-6 flex justify-between items-center">
            <div className="flex justify-start items-center gap-4">
              <div className="text-slate-900 dark:text-foreground text-xl font-semibold leading-7">
                Flags
              </div>
              <div className="flex justify-start items-center gap-2.5">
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
                <div className="text-slate-900 dark:text-foreground text-2xl font-semibold leading-8">
                  {flags.good}
                </div>
              </div>
              <div className="flex justify-start items-center gap-2.5">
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
                <div className="text-slate-900 dark:text-foreground text-2xl font-semibold leading-8">
                  {flags.warning}
                </div>
              </div>
              <div className="flex justify-start items-center gap-2.5">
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
                <div className="text-slate-900 dark:text-foreground text-2xl font-semibold leading-8">
                  {flags.critical}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 shadow-sm">
          <CardContent className="p-6 flex justify-between items-center">
            <div className="flex justify-start items-center gap-2">
              <div className="text-slate-900 dark:text-foreground text-xl font-semibold leading-7">
                Average Score
              </div>
              <div className="flex justify-start items-center gap-2.5">
                <div className="text-slate-900 dark:text-foreground text-3xl font-semibold leading-9">
                  {averageScore}/100
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="w-full flex justify-start items-center gap-4">
        <div className="w-80 flex justify-between items-start">
          <div className="flex-1 relative">
            <Input
              type="text"
              placeholder="Search Agent..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md pr-10"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-900 dark:text-muted-foreground opacity-50" />
          </div>
        </div>

        <div className="flex justify-start items-center gap-2">
          <div className="text-slate-900 dark:text-foreground text-sm font-medium leading-5">
            Project
          </div>
          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
              <SelectValue placeholder="All Projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              <SelectItem value="retention-q3">Retention Q3</SelectItem>
              <SelectItem value="sales-outreach">Sales Outreach</SelectItem>
              <SelectItem value="support-desk">Support Desk</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-start items-center gap-2">
          <div className="text-slate-900 dark:text-foreground text-sm font-medium leading-5">
            Score
          </div>
          <Select value={scoreFilter} onValueChange={setScoreFilter}>
            <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
              <SelectValue placeholder="Select Score..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Scores</SelectItem>
              <SelectItem value="90-100">90-100</SelectItem>
              <SelectItem value="80-89">80-89</SelectItem>
              <SelectItem value="70-79">70-79</SelectItem>
              <SelectItem value="0-69">0-69</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Agents Section Title */}
      <div className="w-full flex flex-col justify-center items-start gap-1.5">
        <h2 className="text-foreground text-lg font-semibold leading-7">
          Agents
        </h2>
      </div>

      {/* Agents Table */}
      <div className="w-full inline-flex justify-start items-start">
        {/* Name Column */}
        <div className="flex-1 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Name
            </div>
            <button
              onClick={() => {
                if (sortDirection === null) setSortDirection("asc");
                else if (sortDirection === "asc") setSortDirection("desc");
                else setSortDirection(null);
              }}
              className="size-4 relative opacity-50 hover:opacity-100"
            >
              <ChevronsUpDown className="size-4 text-primary" />
            </button>
          </div>
          {paginatedAgents.map((agent) => (
            <div
              key={agent.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {agent.name}
              </div>
            </div>
          ))}
        </div>

        {/* Role Column */}
        <div className="flex-1 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Role
            </div>
          </div>
          {paginatedAgents.map((agent) => (
            <div
              key={agent.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {agent.role}
              </div>
            </div>
          ))}
        </div>

        {/* Assignments Column */}
        <div className="w-60 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Assignments
            </div>
          </div>
          {paginatedAgents.map((agent) => (
            <div
              key={agent.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {agent.assignments} Projects
              </div>
            </div>
          ))}
        </div>

        {/* Timezone Column */}
        <div className="w-[463px] inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Timezone
            </div>
          </div>
          {paginatedAgents.map((agent) => (
            <div
              key={agent.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {agent.timezone} — {agent.timezoneDisplay}
              </div>
            </div>
          ))}
        </div>

        {/* Score Column */}
        <div className="w-72 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Score
            </div>
          </div>
          {paginatedAgents.map((agent) => (
            <div
              key={agent.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <ProgressBar progress={agent.score} />
            </div>
          ))}
        </div>

        {/* Trend Column */}
        <div className="w-16 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Trend
            </div>
          </div>
          {paginatedAgents.map((agent) => (
            <div
              key={agent.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-center items-center gap-1.5"
            >
              <TrendIcon trend={agent.trend} />
            </div>
          ))}
        </div>
      </div>

      {/* Pagination */}
      <div className="w-full py-6 bg-background inline-flex justify-center items-center gap-2">
        <div className="flex justify-center items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="h-10 pl-2.5 pr-4 rounded-md flex justify-center items-center gap-1 hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="size-4" />
            <div className="text-foreground text-sm font-medium leading-5">
              Previous
            </div>
          </button>

          <button
            onClick={() => setCurrentPage(1)}
            className={`size-10 rounded-md flex justify-center items-center ${
              currentPage === 1
                ? "bg-background border border-border"
                : "hover:bg-accent"
            }`}
          >
            <div className="text-foreground text-sm font-medium leading-5">
              1
            </div>
          </button>

          <button
            onClick={() => setCurrentPage(2)}
            className={`size-10 rounded-md flex justify-center items-center ${
              currentPage === 2
                ? "bg-background border border-border"
                : "hover:bg-accent"
            }`}
          >
            <div className="text-foreground text-sm font-medium leading-5">
              2
            </div>
          </button>

          <div className="size-9 rounded-md flex justify-center items-center">
            <MoreHorizontal className="size-6" />
          </div>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="h-10 pl-4 pr-2.5 rounded-md flex justify-center items-center gap-1 hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-foreground text-sm font-medium leading-5">
              Next
            </div>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
