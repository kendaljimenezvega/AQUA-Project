import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useCallStore } from "@/store/useCallStore";
import { getCompanies } from "@/api/companies";
import { getProjects } from "@/api/projects";
import { getAgents } from "@/api/agents";
import type { Company, Project, Agent } from "@/types";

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
  const [dateFilter, setDateFilter] = useState("all");
  const [flagFilter, setFlagFilter] = useState("all");
  const [scoreFilter, setScoreFilter] = useState("all");

  // Reference data for filters
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loadingMetadata, setLoadingMetadata] = useState(false);

  // Fetch reference data on mount
  useEffect(() => {
    const fetchMetadata = async () => {
      setLoadingMetadata(true);
      try {
        const [companiesData, projectsData, agentsData] = await Promise.all([
          getCompanies().catch(() => []),
          getProjects().catch(() => []),
          getAgents().catch(() => []),
        ]);
        setCompanies(Array.isArray(companiesData) ? companiesData : []);
        setProjects(Array.isArray(projectsData) ? projectsData : []);
        setAgents(Array.isArray(agentsData) ? agentsData : []);
      } catch (error) {
        console.error("Failed to load metadata:", error);
      } finally {
        setLoadingMetadata(false);
      }
    };
    fetchMetadata();
  }, []);

  // Initialize from store filters
  useEffect(() => {
    if (filters.date_from || filters.date_to) {
      // Determine which date filter matches current filters
      // For simplicity, default to "all" if dates are set
      setDateFilter("all");
    }
    if (filters.flagged) {
      // Map BFF flagged back to UI format for checkbox
      const flagMap: Record<string, string> = {
        high: "high",
        medium: "medium",
        low: "low",
      };
      setFlagFilter(flagMap[filters.flagged] || "all");
    } else {
      setFlagFilter("all");
    }
  }, [filters.date_from, filters.date_to, filters.flagged]);

  // Handle flagged checkbox change (single-select behavior)
  const handleFlaggedChange = (level: "high" | "medium" | "low" | "all") => {
    if (level === "all") {
      setFlagFilter("all");
      updateFilter("flagged", undefined);
    } else {
      // Single-select: set the selected level
      setFlagFilter(level);
      updateFilter("flagged", level);
    }
  };

  return (
    <div className="flex items-center self-stretch gap-4 flex-wrap">
      {/* Today Filter */}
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

      {/* Flagged Filter - Checkbox List */}
      <div className="flex-shrink-0">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Flagged</label>
          <div className="flex flex-col gap-2 p-2 border border-input rounded-md bg-background min-w-[140px]">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="flagged-high"
                checked={flagFilter === "high"}
                onCheckedChange={(checked) => {
                  if (checked) {
                    handleFlaggedChange("high");
                  } else {
                    handleFlaggedChange("all");
                  }
                }}
              />
              <Label
                htmlFor="flagged-high"
                className="text-sm font-normal cursor-pointer"
              >
                High
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="flagged-medium"
                checked={flagFilter === "medium"}
                onCheckedChange={(checked) => {
                  if (checked) {
                    handleFlaggedChange("medium");
                  } else {
                    handleFlaggedChange("all");
                  }
                }}
              />
              <Label
                htmlFor="flagged-medium"
                className="text-sm font-normal cursor-pointer"
              >
                Medium
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="flagged-low"
                checked={flagFilter === "low"}
                onCheckedChange={(checked) => {
                  if (checked) {
                    handleFlaggedChange("low");
                  } else {
                    handleFlaggedChange("all");
                  }
                }}
              />
              <Label
                htmlFor="flagged-low"
                className="text-sm font-normal cursor-pointer"
              >
                Low
              </Label>
            </div>
            {flagFilter !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs mt-1"
                onClick={() => handleFlaggedChange("all")}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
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

      {/* Company Filter */}
      <div className="flex-shrink-0">
        <Select
          value={filters.companyId?.toString() || "all"}
          onValueChange={(value: string) => {
            if (value === "all") {
              updateFilter("companyId", undefined);
            } else {
              updateFilter("companyId", Number(value));
            }
          }}
          disabled={loadingMetadata}
        >
          <SelectTrigger className="w-[140px] h-10">
            <SelectValue placeholder="Company" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Companies</SelectItem>
            {companies.map((company) => (
              <SelectItem key={company.id} value={company.id.toString()}>
                {company.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Project Filter */}
      <div className="flex-shrink-0">
        <Select
          value={filters.projectId?.toString() || "all"}
          onValueChange={(value: string) => {
            if (value === "all") {
              updateFilter("projectId", undefined);
            } else {
              updateFilter("projectId", Number(value));
            }
          }}
          disabled={loadingMetadata}
        >
          <SelectTrigger className="w-[140px] h-10">
            <SelectValue placeholder="Project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id.toString()}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Agent Filter */}
      <div className="flex-shrink-0">
        <Select
          value={filters.agentId || "all"}
          onValueChange={(value: string) => {
            if (value === "all") {
              updateFilter("agentId", undefined);
            } else {
              updateFilter("agentId", value);
            }
          }}
          disabled={loadingMetadata}
        >
          <SelectTrigger className="w-[140px] h-10">
            <SelectValue placeholder="Agent" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Agents</SelectItem>
            {agents.map((agent) => (
              <SelectItem key={agent.id} value={agent.id}>
                {agent.firstname} {agent.lastname}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
