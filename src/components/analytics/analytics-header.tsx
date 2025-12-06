import { useState, useEffect } from "react";
import { ChevronDown, Loader2, X, Download, FileText, FileJson } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { getCompanies } from "@/api/companies";
import { getProjects } from "@/api/projects";
import { getAgents } from "@/api/agents";
import { handleApiError } from "@/api/client";
import { exportAsCSV, exportAsJSON } from "@/lib/statistics-export";
import type { StatisticsFilters, StatisticsResponse } from "@/types/statistics";
import type { Company, Project, Agent } from "@/types";

interface AnalyticsHeaderProps {
  filters: StatisticsFilters;
  onFiltersChange: (filters: StatisticsFilters) => void;
  statistics?: StatisticsResponse | null;
  statisticsLoading?: boolean;
}

export function AnalyticsHeader({
  filters,
  onFiltersChange,
  statistics,
  statisticsLoading = false,
}: AnalyticsHeaderProps) {
  const [dateOpen, setDateOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState({
    companies: false,
    projects: false,
    agents: false,
  });

  // Format date for display
  const formatDateDisplay = (dateString?: string) => {
    if (!dateString) return "mm/dd/yyyy";
    const [yearStr, monthStr, dayStr] = dateString.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const day = Number(dayStr);
    if (![year, month, day].every((part) => Number.isFinite(part))) {
      return "mm/dd/yyyy";
    }
    const date = new Date(year, month - 1, day);
    const monthFormatted = String(date.getMonth() + 1).padStart(2, "0");
    const dayFormatted = String(date.getDate()).padStart(2, "0");
    const yearFormatted = date.getFullYear();
    return `${monthFormatted}/${dayFormatted}/${yearFormatted}`;
  };

  // Fetch reference data
  useEffect(() => {
    const fetchReferenceData = async () => {
      // Fetch companies
      setLoading((prev) => ({ ...prev, companies: true }));
      try {
        const companiesData = await getCompanies();
        setCompanies(Array.isArray(companiesData) ? companiesData : []);
      } catch (err) {
        handleApiError(err);
        setCompanies([]);
      } finally {
        setLoading((prev) => ({ ...prev, companies: false }));
      }

      // Fetch projects
      setLoading((prev) => ({ ...prev, projects: true }));
      try {
        const projectsData = await getProjects();
        setProjects(Array.isArray(projectsData) ? projectsData : []);
      } catch (err) {
        handleApiError(err);
        setProjects([]);
      } finally {
        setLoading((prev) => ({ ...prev, projects: false }));
      }

      // Fetch agents
      setLoading((prev) => ({ ...prev, agents: true }));
      try {
        const agentsData = await getAgents();
        setAgents(Array.isArray(agentsData) ? agentsData : []);
      } catch (err) {
        handleApiError(err);
        setAgents([]);
      } finally {
        setLoading((prev) => ({ ...prev, agents: false }));
      }
    };

    fetchReferenceData();
  }, []);

  // Handle date change - set both dateFrom and dateTo to selected date
  const handleDateChange = (date: string) => {
    onFiltersChange({
      ...filters,
      dateFrom: date,
      dateTo: date,
    });
    setDateOpen(false);
  };

  // Handle date clear
  const handleDateClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFiltersChange({
      ...filters,
      dateFrom: undefined,
      dateTo: undefined,
    });
  };

  // Handle company change
  const handleCompanyChange = (companyId: string) => {
    onFiltersChange({
      ...filters,
      companyId: companyId === "__all__" ? undefined : companyId,
      // Reset project when company changes (project may belong to different company)
      projectId: undefined,
    });
  };

  // Handle project change
  const handleProjectChange = (projectId: string) => {
    onFiltersChange({
      ...filters,
      projectId: projectId === "__all__" ? undefined : projectId,
    });
  };

  // Handle agent change
  const handleAgentChange = (agentId: string) => {
    onFiltersChange({
      ...filters,
      agentId: agentId === "__all__" ? undefined : agentId,
    });
  };

  const buildDateTriggerLabel = (dateString?: string) =>
    dateString
      ? `Select date, selected ${formatDateDisplay(dateString)}`
      : "Select date, no date selected";

  // Handle export actions
  useEffect(() => {
    if (statisticsLoading) {
      setExportMenuOpen(false);
    }
  }, [statisticsLoading]);

  const handleExportCSV = () => {
    if (statisticsLoading || !statistics) {
      return;
    }
    exportAsCSV(statistics, filters);
    setExportMenuOpen(false);
  };

  const handleExportJSON = () => {
    if (statisticsLoading || !statistics) {
      return;
    }
    exportAsJSON(statistics, filters);
    setExportMenuOpen(false);
  };

  const canExport =
    Boolean(statistics && statistics.data.totalCalls > 0) && !statisticsLoading;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
          Analytics
        </h1>
        {canExport && (
          <Popover open={exportMenuOpen} onOpenChange={setExportMenuOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="default"
                size="sm"
                className="text-sm"
                aria-label="Export statistics"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-2" align="end">
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-2"
                  onClick={handleExportCSV}
                >
                  <FileText className="h-4 w-4" />
                  <span>Export as CSV</span>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-2"
                  onClick={handleExportJSON}
                >
                  <FileJson className="h-4 w-4" />
                  <span>Export as JSON</span>
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="flex flex-wrap gap-4">
        {/* Date Filter */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Date</label>
          <Popover open={dateOpen} onOpenChange={setDateOpen} modal={false}>
            <PopoverTrigger asChild>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDateOpen(true)}
                  className="h-9 px-3 py-2 pr-8 bg-background rounded-md shadow-sm border border-input text-sm font-normal text-foreground cursor-pointer flex items-center justify-between min-w-[120px] text-left hover:border-ring hover:text-foreground transition-colors"
                  aria-label={buildDateTriggerLabel(filters.dateFrom)}
                >
                  <span
                    className={
                      filters.dateFrom
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {formatDateDisplay(filters.dateFrom)}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
                {filters.dateFrom && (
                  <button
                    type="button"
                    onClick={handleDateClear}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded hover:bg-muted transition-colors"
                    aria-label="Clear date filter"
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                  </button>
                )}
              </div>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0 z-[100]"
              align="start"
              side="bottom"
              sideOffset={4}
              onInteractOutside={(e) => {
                const target = e.target as HTMLElement;
                const calendarElement = target.closest("[data-calendar]");
                if (calendarElement) {
                  e.preventDefault();
                }
              }}
            >
              <div onClick={(e) => e.stopPropagation()}>
                <Calendar
                  value={filters.dateFrom}
                  onChange={(date) => {
                    if (date) {
                      handleDateChange(date);
                    }
                  }}
                  onClose={() => setDateOpen(false)}
                />
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Company Filter */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Company</label>
          <div className="relative">
            <Select
              value={filters.companyId || "__all__"}
              onValueChange={handleCompanyChange}
              disabled={loading.companies}
            >
              <SelectTrigger className="min-w-[120px] h-9 pr-8">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {loading.companies ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <SelectItem value="__all__">All Companies</SelectItem>
                    {companies.map((company) => (
                      <SelectItem key={company.id} value={String(company.id)}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
            {filters.companyId && (
              <button
                type="button"
                onClick={() => handleCompanyChange("__all__")}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded hover:bg-muted transition-colors z-10"
                aria-label="Clear company filter"
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        </div>

        {/* Project Filter */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Project</label>
          <div className="relative">
            <Select
              value={filters.projectId || "__all__"}
              onValueChange={handleProjectChange}
              disabled={loading.projects}
            >
              <SelectTrigger className="min-w-[120px] h-9 pr-8">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {loading.projects ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <SelectItem value="__all__">All Projects</SelectItem>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={String(project.id)}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
            {filters.projectId && (
              <button
                type="button"
                onClick={() => handleProjectChange("__all__")}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded hover:bg-muted transition-colors z-10"
                aria-label="Clear project filter"
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        </div>

        {/* Agent Filter */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Agent</label>
          <div className="relative">
            <Select
              value={filters.agentId || "__all__"}
              onValueChange={handleAgentChange}
              disabled={loading.agents}
            >
              <SelectTrigger className="min-w-[140px] h-9 pr-8">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {loading.agents ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <SelectItem value="__all__">All Agents</SelectItem>
                    {agents.map((agent) => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.firstname} {agent.lastname}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
            {filters.agentId && (
              <button
                type="button"
                onClick={() => handleAgentChange("__all__")}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded hover:bg-muted transition-colors z-10"
                aria-label="Clear agent filter"
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
