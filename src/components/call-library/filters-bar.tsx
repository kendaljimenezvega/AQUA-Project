import { useState, useEffect, useRef, useMemo } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectSeparator,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { formatISODateForDisplay } from "@/lib/date";
import { useCallStore } from "@/store/useCallStore";
import { useAgents } from "@/features/agents/hooks/useAgents";
import { getCompanies } from "@/api/companies";
import { getProjects } from "@/api/projects";
import type { Agent, Company, Project } from "@/types";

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
    case "last7days": {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekAgoStr = weekAgo.toISOString().split("T")[0];
      const todayStr = today.toISOString().split("T")[0];
      return { from: weekAgoStr, to: todayStr };
    }
    case "last30days": {
      const monthAgo = new Date(today);
      monthAgo.setDate(monthAgo.getDate() - 30);
      const monthAgoStr = monthAgo.toISOString().split("T")[0];
      const todayStr = today.toISOString().split("T")[0];
      return { from: monthAgoStr, to: todayStr };
    }
    case "thismonth": {
      const firstDayOfMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      );
      const firstDayStr = firstDayOfMonth.toISOString().split("T")[0];
      const todayStr = today.toISOString().split("T")[0];
      return { from: firstDayStr, to: todayStr };
    }
    case "lastmonth": {
      const firstDayOfLastMonth = new Date(
        today.getFullYear(),
        today.getMonth() - 1,
        1
      );
      const lastDayOfLastMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        0
      );
      const firstDayStr = firstDayOfLastMonth.toISOString().split("T")[0];
      const lastDayStr = lastDayOfLastMonth.toISOString().split("T")[0];
      return { from: firstDayStr, to: lastDayStr };
    }
    case "custom":
      // Custom range - not yet functional
      return {}; // No date filter for now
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

/**
 * Map date filter values to display text
 */
const DATE_FILTER_DISPLAY_MAP: Record<string, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last7days: "Last 7 days",
  last30days: "Last 30 days",
  thismonth: "This month",
  lastmonth: "Last month",
  custom: "Custom Range...",
  all: "All Time",
};

/**
 * Map score filter values to display text
 */
const SCORE_FILTER_DISPLAY_MAP: Record<string, string> = {
  all: "All Scores",
  high: "High (80-100)",
  medium: "Medium (60-79)",
  low: "Low (0-59)",
  custom: "Custom Range...",
};

type SearchResultType = "agent" | "company" | "project";

interface SearchResult {
  type: SearchResultType;
  id: string;
  label: string;
  data: Agent | Company | Project;
}

export function FiltersBar() {
  const { filters, updateFilter } = useCallStore();
  const { agents, loading: agentsLoading } = useAgents();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState({ companies: false, projects: false });
  const [searchQuery, setSearchQuery] = useState("");
  const [typeaheadOpen, setTypeaheadOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(
    null
  );
  const [dateFilter, setDateFilter] = useState("today");
  const [selectedFlags, setSelectedFlags] = useState<string[]>([]);
  const [scoreFilter, setScoreFilter] = useState("all");
  const [flagPopoverOpen, setFlagPopoverOpen] = useState(false);
  const [customRangeDialogOpen, setCustomRangeDialogOpen] = useState(false);
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [includeCallCreation, setIncludeCallCreation] = useState(true);
  const [includeAIAnalysis, setIncludeAIAnalysis] = useState(false);
  const [includeManualReview, setIncludeManualReview] = useState(false);
  const [fromCalendarOpen, setFromCalendarOpen] = useState(false);
  const [toCalendarOpen, setToCalendarOpen] = useState(false);
  const [previousDateFilter, setPreviousDateFilter] = useState("today");
  const isUserSelectionRef = useRef(false);

  // Initialize date range and include toggles from filters when dialog opens
  useEffect(() => {
    if (customRangeDialogOpen) {
      // Set date inputs from current filters
      if (filters.date_from) {
        setDateFrom(filters.date_from);
      }
      if (filters.date_to) {
        setDateTo(filters.date_to);
      }
      // Initialize include toggles from filter state (default to true for call creation if not set)
      setIncludeCallCreation(filters.includeCallCreationDate ?? true);
      setIncludeAIAnalysis(filters.includeAIAnalysisDate ?? false);
      setIncludeManualReview(filters.includeManualReviewDate ?? false);
    }
  }, [
    customRangeDialogOpen,
    filters.date_from,
    filters.date_to,
    filters.includeCallCreationDate,
    filters.includeAIAnalysisDate,
    filters.includeManualReviewDate,
  ]);

  // Fetch companies and projects on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading((prev) => ({ ...prev, companies: true }));
      try {
        const companiesData = await getCompanies();
        setCompanies(Array.isArray(companiesData) ? companiesData : []);
      } catch (err) {
        console.error("Failed to fetch companies:", err);
        setCompanies([]);
      } finally {
        setLoading((prev) => ({ ...prev, companies: false }));
      }

      setLoading((prev) => ({ ...prev, projects: true }));
      try {
        const projectsData = await getProjects();
        setProjects(Array.isArray(projectsData) ? projectsData : []);
      } catch (err) {
        console.error("Failed to fetch projects:", err);
        setProjects([]);
      } finally {
        setLoading((prev) => ({ ...prev, projects: false }));
      }
    };

    fetchData();
  }, []);

  // Filter search results based on query
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) {
      return [];
    }

    const query = searchQuery.toLowerCase();
    const results: SearchResult[] = [];

    // Search agents
    agents.forEach((agent) => {
      const fullName = `${agent.firstname} ${agent.lastname}`;
      const firstName = agent.firstname.toLowerCase();
      const lastName = agent.lastname.toLowerCase();
      const fullNameLower = fullName.toLowerCase();

      if (
        fullNameLower.includes(query) ||
        firstName.includes(query) ||
        lastName.includes(query)
      ) {
        results.push({
          type: "agent",
          id: agent.id,
          label: fullName,
          data: agent,
        });
      }
    });

    // Search companies
    companies.forEach((company) => {
      if (company.name.toLowerCase().includes(query)) {
        results.push({
          type: "company",
          id: company.id,
          label: company.name,
          data: company,
        });
      }
    });

    // Search projects
    projects.forEach((project) => {
      if (project.name.toLowerCase().includes(query)) {
        results.push({
          type: "project",
          id: project.id,
          label: project.name,
          data: project,
        });
      }
    });

    return results;
  }, [searchQuery, agents, companies, projects]);

  // Group results by type
  const groupedResults = useMemo(() => {
    const grouped: Record<SearchResultType, SearchResult[]> = {
      agent: [],
      company: [],
      project: [],
    };

    searchResults.forEach((result) => {
      grouped[result.type].push(result);
    });

    return grouped;
  }, [searchResults]);

  // Initialize selected result from filters
  useEffect(() => {
    const initializeFromFilters = async () => {
      if (filters.agentId && agents.length > 0) {
        const agent = agents.find((a) => a.id === filters.agentId);
        if (agent) {
          setSelectedResult({
            type: "agent",
            id: agent.id,
            label: `${agent.firstname} ${agent.lastname}`,
            data: agent,
          });
          setSearchQuery(`${agent.firstname} ${agent.lastname}`);
          return;
        }
      }

      if (filters.companyId && companies.length > 0) {
        const company = companies.find(
          (c) => c.id === String(filters.companyId)
        );
        if (company) {
          setSelectedResult({
            type: "company",
            id: company.id,
            label: company.name,
            data: company,
          });
          setSearchQuery(company.name);
          return;
        }
      }

      if (filters.projectId && projects.length > 0) {
        const project = projects.find(
          (p) => p.id === String(filters.projectId)
        );
        if (project) {
          setSelectedResult({
            type: "project",
            id: project.id,
            label: project.name,
            data: project,
          });
          setSearchQuery(project.name);
          return;
        }
      }

      // Clear if no matching filter
      if (!filters.agentId && !filters.companyId && !filters.projectId) {
        setSelectedResult(null);
        setSearchQuery("");
      }
    };

    initializeFromFilters();
  }, [
    filters.agentId,
    filters.companyId,
    filters.projectId,
    agents,
    companies,
    projects,
  ]);

  // Handle result selection
  const handleResultSelect = (result: SearchResult) => {
    setSelectedResult(result);
    setSearchQuery(result.label);
    setTypeaheadOpen(false);

    // Clear other filters and set the selected one
    if (result.type === "agent") {
      updateFilter("agentId", result.id);
      updateFilter("companyId", undefined);
      updateFilter("projectId", undefined);
    } else if (result.type === "company") {
      updateFilter("companyId", Number(result.id));
      updateFilter("agentId", undefined);
      updateFilter("projectId", undefined);
    } else if (result.type === "project") {
      updateFilter("projectId", Number(result.id));
      updateFilter("agentId", undefined);
      updateFilter("companyId", undefined);
    }
  };

  // Handle clearing search
  const handleClearSearch = () => {
    setSelectedResult(null);
    setSearchQuery("");
    updateFilter("agentId", undefined);
    updateFilter("companyId", undefined);
    updateFilter("projectId", undefined);
    setTypeaheadOpen(false);
  };

  // Initialize from store filters - only on mount or when filters change externally
  useEffect(() => {
    // Don't override user selection
    if (isUserSelectionRef.current) {
      isUserSelectionRef.current = false;
      return;
    }

    if (filters.date_from || filters.date_to) {
      // Try to detect which preset matches the current date filters
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split("T")[0];

      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekAgoStr = weekAgo.toISOString().split("T")[0];

      const monthAgo = new Date(today);
      monthAgo.setDate(monthAgo.getDate() - 30);
      const monthAgoStr = monthAgo.toISOString().split("T")[0];

      const firstDayOfMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      );
      const firstDayStr = firstDayOfMonth.toISOString().split("T")[0];

      const firstDayOfLastMonth = new Date(
        today.getFullYear(),
        today.getMonth() - 1,
        1
      );
      const lastDayOfLastMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        0
      );
      const firstDayLastMonthStr = firstDayOfLastMonth
        .toISOString()
        .split("T")[0];
      const lastDayLastMonthStr = lastDayOfLastMonth
        .toISOString()
        .split("T")[0];

      // Check which preset matches
      if (filters.date_from === todayStr && filters.date_to === todayStr) {
        setDateFilter("today");
      } else if (
        filters.date_from === yesterdayStr &&
        filters.date_to === yesterdayStr
      ) {
        setDateFilter("yesterday");
      } else if (
        filters.date_from === weekAgoStr &&
        filters.date_to === todayStr
      ) {
        setDateFilter("last7days");
      } else if (
        filters.date_from === monthAgoStr &&
        filters.date_to === todayStr
      ) {
        setDateFilter("last30days");
      } else if (
        filters.date_from === firstDayStr &&
        filters.date_to === todayStr
      ) {
        setDateFilter("thismonth");
      } else if (
        filters.date_from === firstDayLastMonthStr &&
        filters.date_to === lastDayLastMonthStr
      ) {
        setDateFilter("lastmonth");
      } else {
        // If no preset matches, keep current selection or default to "all"
        // Don't reset if user just made a selection
      }
    } else if (!filters.date_from && !filters.date_to) {
      // No date filters - default to "today" if not already set
      if (dateFilter === "all") {
        setDateFilter("today");
      }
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
    const bffFlags: ("high" | "medium" | "low")[] | undefined =
      newFlags.length > 0
        ? newFlags.map(
            (f) => FLAG_UI_TO_BFF_MAP[f] as "high" | "medium" | "low"
          )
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
      {/* Typeahead Search - First */}
      <div className="w-[464px] inline-flex justify-start items-center gap-1">
        <Popover open={typeaheadOpen} onOpenChange={setTypeaheadOpen}>
          <PopoverTrigger asChild>
            <div className="flex-1 h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex justify-between items-center cursor-text">
              <input
                type="text"
                placeholder="Search by Agent, Company, Project..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setTypeaheadOpen(true);
                }}
                onFocus={() => setTypeaheadOpen(true)}
                className="flex-1 justify-start text-muted-foreground text-sm font-normal font-['Inter'] leading-5 bg-transparent border-0 outline-0 placeholder:text-muted-foreground"
              />
              <div className="flex items-center gap-1">
                {selectedResult && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClearSearch();
                    }}
                    className="size-5 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="h-3 w-3 text-muted-foreground" />
                  </button>
                )}
                <div className="size-6 relative overflow-hidden flex items-center justify-center">
                  <Search className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent
            className="w-[464px] p-0"
            align="start"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <Command shouldFilter={false}>
              <CommandList>
                {agentsLoading || loading.companies || loading.projects ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    Loading...
                  </div>
                ) : searchResults.length === 0 ? (
                  <CommandEmpty>No results found.</CommandEmpty>
                ) : (
                  <>
                    {groupedResults.agent.length > 0 && (
                      <CommandGroup heading="Agents">
                        {groupedResults.agent.map((result) => (
                          <CommandItem
                            key={`agent-${result.id}`}
                            value={result.label}
                            onSelect={() => handleResultSelect(result)}
                            className="cursor-pointer"
                          >
                            {result.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                    {groupedResults.company.length > 0 && (
                      <CommandGroup heading="Companies">
                        {groupedResults.company.map((result) => (
                          <CommandItem
                            key={`company-${result.id}`}
                            value={result.label}
                            onSelect={() => handleResultSelect(result)}
                            className="cursor-pointer"
                          >
                            {result.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                    {groupedResults.project.length > 0 && (
                      <CommandGroup heading="Projects">
                        {groupedResults.project.map((result) => (
                          <CommandItem
                            key={`project-${result.id}`}
                            value={result.label}
                            onSelect={() => handleResultSelect(result)}
                            className="cursor-pointer"
                          >
                            {result.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Date Filter - Second */}
      <div className="flex-shrink-0">
        <Select
          value={dateFilter}
          onValueChange={(value: string) => {
            isUserSelectionRef.current = true;
            if (value === "custom") {
              setPreviousDateFilter(dateFilter);
              setDateFilter("custom");
              setCustomRangeDialogOpen(true);
            } else {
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
            }
          }}
        >
          <SelectTrigger className="w-[170px] h-10">
            <SelectValue placeholder="Today">
              {DATE_FILTER_DISPLAY_MAP[dateFilter] || "Today"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="w-44 rounded-bl-md rounded-br-md shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border-l border-r border-b border-primary/80 p-[5px] [&>div[data-radix-select-viewport]]:p-0 bg-white dark:bg-popover">
            <SelectItem
              value="today"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              Today
            </SelectItem>
            <SelectItem
              value="yesterday"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              Yesterday
            </SelectItem>
            <SelectItem
              value="last7days"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              Last 7 days
            </SelectItem>
            <SelectItem
              value="last30days"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              Last 30 days
            </SelectItem>
            <SelectItem
              value="thismonth"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              This month
            </SelectItem>
            <SelectItem
              value="lastmonth"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              Last month
            </SelectItem>
            <SelectSeparator className="h-0 outline outline-1 outline-offset-[-0.50px] outline-slate-100 dark:outline-slate-700 my-0 bg-white dark:bg-popover" />
            <SelectItem
              value="custom"
              className="pl-3 pr-2 py-1.5 bg-white dark:bg-popover border-t border-primary/30 dark:border-primary/20 hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:first-child]:hidden [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5 relative"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute left-3 top-1/2 -translate-y-1/2 flex-shrink-0"
              >
                <path
                  d="M16 1C16.5523 1 17 1.44772 17 2V3H19C20.6569 3 22 4.34315 22 6V20C22 21.6569 20.6569 23 19 23H5C3.34315 23 2 21.6569 2 20V6C2 4.34315 3.34315 3 5 3H7V2C7 1.44772 7.44772 1 8 1C8.55228 1 9 1.44772 9 2V3H15V2C15 1.44772 15.4477 1 16 1ZM4 11V20C4 20.5523 4.44772 21 5 21H19C19.5523 21 20 20.5523 20 20V11H4ZM5 5C4.44772 5 4 5.44772 4 6V9H20V6C20 5.44772 19.5523 5 19 5H17V6C17 6.55228 16.5523 7 16 7C15.4477 7 15 6.55228 15 6V5H9V6C9 6.55228 8.55228 7 8 7C7.44772 7 7 6.55228 7 6V5H5Z"
                  fill="black"
                  className="dark:fill-white"
                />
              </svg>
              <span className="ml-6">Custom Range...</span>
            </SelectItem>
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
          <SelectTrigger className="w-[170px] h-10">
            <SelectValue placeholder="All Scores">
              {SCORE_FILTER_DISPLAY_MAP[scoreFilter] || "All Scores"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="w-44 rounded-bl-md rounded-br-md shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border-l border-r border-b border-primary/80 p-[5px] [&>div[data-radix-select-viewport]]:p-0 bg-white dark:bg-popover">
            <SelectItem
              value="all"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              All Scores
            </SelectItem>
            <SelectItem
              value="high"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              High (80-100)
            </SelectItem>
            <SelectItem
              value="medium"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              Medium (60-79)
            </SelectItem>
            <SelectItem
              value="low"
              className="pl-9 pr-2 py-1.5 bg-white dark:bg-popover hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5"
            >
              Low (0-59)
            </SelectItem>
            <SelectSeparator className="h-0 outline outline-1 outline-offset-[-0.50px] outline-slate-100 dark:outline-slate-700 my-0 bg-white dark:bg-popover" />
            <SelectItem
              value="custom"
              className="pl-3 pr-2 py-1.5 bg-white dark:bg-popover border-t border-primary/30 dark:border-primary/20 hover:bg-primary/10 focus:bg-primary/10 data-[highlighted]:bg-primary/10 rounded-none [&>span:first-child]:hidden [&>span:last-child]:text-primary [&>span:last-child]:text-sm [&>span:last-child]:font-medium [&>span:last-child]:font-['Inter'] [&>span:last-child]:leading-5 relative"
            >
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="flex-shrink-0"
                >
                  <path
                    d="M17 13C19.2091 13 21 14.7909 21 17C21 19.2091 19.2091 21 17 21C15.1362 21 13.57 19.7252 13.126 18H5C4.44772 18 4 17.5523 4 17C4 16.4477 4.44772 16 5 16H13.126C13.57 14.2748 15.1362 13 17 13ZM17 15C15.8954 15 15 15.8954 15 17C15 18.1046 15.8954 19 17 19C18.1046 19 19 18.1046 19 17C19 15.8954 18.1046 15 17 15ZM7 3C8.86657 3 10.4336 4.27874 10.875 6.00781C10.916 6.00271 10.9577 6 11 6H20C20.5523 6 21 6.44772 21 7C21 7.55228 20.5523 8 20 8H11C10.9576 8 10.916 7.99633 10.875 7.99121C10.4339 9.72075 8.8669 11 7 11C4.79086 11 3 9.20914 3 7C3 4.79086 4.79086 3 7 3ZM7 5C5.89543 5 5 5.89543 5 7C5 8.10457 5.89543 9 7 9C8.10457 9 9 8.10457 9 7C9 5.89543 8.10457 5 7 5Z"
                    fill="black"
                    className="dark:fill-white"
                  />
                </svg>
              </span>
              <span className="ml-6">Custom Range...</span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Custom Range Dialog */}
      <Dialog
        open={customRangeDialogOpen}
        onOpenChange={setCustomRangeDialogOpen}
      >
        <DialogContent className="w-[512px] p-6 bg-background rounded-lg shadow-[0px_4px_6px_-2px_rgba(0,0,0,0.05)] shadow-lg outline outline-1 outline-offset-[-1px] outline-border">
          <DialogHeader className="sr-only">
            <DialogTitle>Select Date Range</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col justify-center items-start gap-1.5 mt-6">
            <div className="text-foreground text-lg font-semibold font-['Inter'] leading-7">
              Select Date Range
            </div>
          </div>

          <div className="inline-flex justify-start items-end gap-2">
            <div className="flex-1 inline-flex flex-col justify-start items-start gap-1">
              <div className="inline-flex justify-start items-center gap-2">
                <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                  Data Range
                </div>
              </div>
              <Popover
                open={fromCalendarOpen}
                onOpenChange={setFromCalendarOpen}
              >
                <PopoverTrigger asChild>
                  <div className="self-stretch h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary inline-flex justify-start items-center gap-2.5 cursor-pointer">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-normal font-['Inter'] leading-5">
                      From: {dateFrom ? formatISODateForDisplay(dateFrom) : ""}
                    </div>
                    <ChevronDown className="size-4 opacity-50" />
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    value={dateFrom}
                    onChange={(date) => {
                      setDateFrom(date);
                      setFromCalendarOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex-1 flex justify-start items-center gap-1">
              <Popover open={toCalendarOpen} onOpenChange={setToCalendarOpen}>
                <PopoverTrigger asChild>
                  <div className="flex-1 h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary flex justify-start items-center gap-2.5 cursor-pointer">
                    <div className="flex-1 justify-start text-muted-foreground text-sm font-normal font-['Inter'] leading-5">
                      To: {dateTo ? formatISODateForDisplay(dateTo) : ""}
                    </div>
                    <ChevronDown className="size-4 opacity-50" />
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    value={dateTo}
                    onChange={(date) => {
                      setDateTo(date);
                      setToCalendarOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex flex-col justify-start items-start gap-3">
            <div className="inline-flex justify-start items-center gap-2">
              <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                Include
              </div>
            </div>
            <div className="inline-flex justify-start items-center gap-2">
              <Switch
                checked={includeCallCreation}
                onCheckedChange={setIncludeCallCreation}
                className={includeCallCreation ? "bg-primary" : "bg-primary/30"}
              />
              <div className="justify-start text-black dark:text-white text-sm font-medium font-['Inter'] leading-4">
                Call creation date
              </div>
            </div>
            <div className="inline-flex justify-start items-center gap-2">
              <Switch
                checked={includeAIAnalysis}
                onCheckedChange={setIncludeAIAnalysis}
                className={includeAIAnalysis ? "bg-primary" : "bg-primary/30"}
              />
              <div className="justify-start text-black dark:text-white text-sm font-medium font-['Inter'] leading-4">
                AI analysis date
              </div>
            </div>
            <div className="inline-flex justify-start items-center gap-2">
              <Switch
                checked={includeManualReview}
                onCheckedChange={setIncludeManualReview}
                className={includeManualReview ? "bg-primary" : "bg-primary/30"}
              />
              <div className="justify-start text-black dark:text-white text-sm font-medium font-['Inter'] leading-4">
                Manual review date
              </div>
            </div>
          </div>

          <div className="inline-flex justify-end items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setDateFilter(previousDateFilter);
                setCustomRangeDialogOpen(false);
              }}
              className="px-4 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary"
            >
              <div className="justify-start text-primary text-sm font-medium font-['Inter'] leading-6">
                Cancel
              </div>
            </Button>
            <Button
              onClick={() => {
                if (dateFrom && dateTo) {
                  updateFilter("date_from", dateFrom);
                  updateFilter("date_to", dateTo);
                  // Store include toggle preferences in filter state
                  updateFilter("includeCallCreationDate", includeCallCreation);
                  updateFilter("includeAIAnalysisDate", includeAIAnalysis);
                  updateFilter("includeManualReviewDate", includeManualReview);
                  setDateFilter("custom");
                  isUserSelectionRef.current = true;
                }
                setCustomRangeDialogOpen(false);
              }}
              className="px-4 py-2 bg-slate-900 dark:bg-slate-800 rounded-md"
            >
              <div className="justify-start text-white text-sm font-medium font-['Inter'] leading-6">
                Apply
              </div>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
