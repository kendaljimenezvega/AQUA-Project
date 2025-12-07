import { useState, useMemo } from "react";
import {
  FolderKanban,
  CheckCircle2,
  PauseCircle,
  MinusCircle,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  MoreHorizontal,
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
import { useProjects } from "@/features/projects/hooks/useProjects";
import type { Project, ProjectStatus } from "@/types";
import { CONFIG } from "@/constants/config";

interface ProjectDetail extends Project {
  status: ProjectStatus;
  assignedAgents: number;
  startDate: string;
  endDate: string | "TBD";
  progress: number;
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  switch (status) {
    case "Active":
      return (
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
          <div className="text-foreground text-sm font-normal leading-5 whitespace-nowrap">
            Active
          </div>
        </div>
      );
    case "On hold":
      return (
        <div className="flex items-center gap-1.5">
          <PauseCircle className="h-4 w-4 text-muted-foreground" />
          <div className="text-foreground text-sm font-normal leading-5 whitespace-nowrap">
            On hold
          </div>
        </div>
      );
    case "Archived":
      return (
        <div className="flex items-center gap-1.5">
          <MinusCircle className="h-4 w-4 text-muted-foreground" />
          <div className="text-foreground text-sm font-normal leading-5 whitespace-nowrap">
            Archived
          </div>
        </div>
      );
  }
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
        {progress}%
      </div>
    </div>
  );
}

interface ProjectsTabProps {
  companyId?: string;
}

export function ProjectsTab({ companyId }: ProjectsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = CONFIG.PAGINATION.DEFAULT_PAGE_SIZE;

  // Fetch projects from API
  const { projects, loading, error } = useProjects(companyId);

  // Transform API projects to ProjectDetail format with defaults
  const projectsWithDefaults = useMemo(() => {
    return projects.map((project): ProjectDetail => ({
      ...project,
      name: project.name || "Unnamed Project",
      status: project.status || "Active",
      assignedAgents: project.assignedAgents ?? 0,
      startDate: project.startDate || "N/A",
      endDate: project.endDate || "TBD",
      progress: project.progress ?? 0,
    }));
  }, [projects]);

  // Filter projects
  const filteredProjects = useMemo(() => {
    let filtered = [...projectsWithDefaults];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((project) =>
        project.name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((project) => project.status === statusFilter);
    }

    // Filter by date range (simplified - would need proper date parsing in real app)
    // For now, just return all if dates are set

    return filtered;
  }, [projectsWithDefaults, searchQuery, statusFilter, fromDate, toDate]);

  // Calculate summary stats
  const totalProjects = projectsWithDefaults.length;
  const activeProjects = projectsWithDefaults.filter(
    (p) => p.status === "Active"
  ).length;
  const onHoldProjects = projectsWithDefaults.filter(
    (p) => p.status === "On hold"
  ).length;
  const archivedProjects = projectsWithDefaults.filter(
    (p) => p.status === "Archived"
  ).length;

  // Pagination
  const totalPages = Math.ceil(filteredProjects.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedProjects = filteredProjects.slice(startIndex, endIndex);
  const showingCount = filteredProjects.length;
  const totalCount = projectsWithDefaults.length;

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
              <FolderKanban className="size-6 text-slate-900 dark:text-foreground" />
              <div className="text-slate-900 dark:text-foreground text-xl font-semibold leading-7">
                Total Projects
              </div>
              <div className="text-slate-900 dark:text-foreground text-3xl font-semibold leading-9">
                {totalProjects}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 shadow-sm">
          <CardContent className="p-6 flex justify-between items-center">
            <div className="flex justify-start items-center gap-4">
              <div className="text-slate-900 dark:text-foreground text-xl font-semibold leading-7">
                Active
              </div>
              <div className="flex justify-start items-center gap-2.5">
                <CheckCircle2 className="size-6 text-green-600 dark:text-green-500" />
                <div className="text-slate-900 dark:text-foreground text-2xl font-semibold leading-8">
                  {activeProjects}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 shadow-sm">
          <CardContent className="p-6 flex justify-between items-center">
            <div className="flex justify-start items-center gap-4">
              <div className="text-slate-900 dark:text-foreground text-xl font-semibold leading-7">
                On hold
              </div>
              <div className="flex justify-start items-center gap-2.5">
                <PauseCircle className="size-6 text-muted-foreground" />
                <div className="text-slate-900 dark:text-foreground text-2xl font-semibold leading-8">
                  {onHoldProjects}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 shadow-sm">
          <CardContent className="p-6 flex justify-between items-center">
            <div className="flex justify-start items-center gap-4">
              <div className="text-slate-900 dark:text-foreground text-xl font-semibold leading-7">
                Archived
              </div>
              <div className="flex justify-start items-center gap-2.5">
                <MinusCircle className="size-6 text-muted-foreground" />
                <div className="text-slate-900 dark:text-foreground text-2xl font-semibold leading-8">
                  {archivedProjects}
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
              placeholder="Search Project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md pr-10"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-900 dark:text-muted-foreground opacity-50" />
          </div>
        </div>

        <div className="flex justify-start items-center gap-2">
          <div className="text-slate-900 dark:text-foreground text-sm font-medium leading-5">
            Status
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="On hold">On hold</SelectItem>
              <SelectItem value="Archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-start items-center gap-2">
          <div className="text-slate-900 dark:text-foreground text-sm font-medium leading-5">
            Data Range
          </div>
          <Select
            value={fromDate || undefined}
            onValueChange={(value) => setFromDate(value || "")}
          >
            <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
              <SelectValue placeholder="From.." />
            </SelectTrigger>
            <SelectContent>
              {/* Add date options here - placeholder removed to avoid empty string value */}
            </SelectContent>
          </Select>
          <Select
            value={toDate || undefined}
            onValueChange={(value) => setToDate(value || "")}
          >
            <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
              <SelectValue placeholder="To..." />
            </SelectTrigger>
            <SelectContent>
              {/* Add date options here - placeholder removed to avoid empty string value */}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-primary text-base font-normal leading-7">
        Showing {showingCount} of {totalCount} projects
      </div>

      {/* Projects Table */}
      <div className="w-full inline-flex justify-start items-start">
        <div className="w-72 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Project
            </div>
            <ChevronDown className="size-4 opacity-50" />
          </div>
          {paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {project.name}
              </div>
            </div>
          ))}
        </div>

        <div className="w-48 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Status
            </div>
          </div>
          {paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="self-stretch px-3 py-2.5 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <StatusBadge status={project.status} />
            </div>
          ))}
        </div>

        <div className="w-36 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Assigned Agents
            </div>
          </div>
          {paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-center items-center gap-2"
            >
              <div className="flex-1 text-center justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {project.assignedAgents}
              </div>
            </div>
          ))}
        </div>

        <div className="w-40 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Start Date
            </div>
          </div>
          {paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {project.startDate}
              </div>
            </div>
          ))}
        </div>

        <div className="w-40 inline-flex flex-col justify-start items-center">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              End Date
            </div>
          </div>
          {paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-foreground text-sm font-normal leading-5 line-clamp-1">
                {project.endDate}
              </div>
            </div>
          ))}
        </div>

        <div className="w-[457px] inline-flex flex-col justify-start items-start">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Progress
            </div>
          </div>
          {paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="self-stretch p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <ProgressBar progress={project.progress} />
            </div>
          ))}
        </div>

        <div className="w-20 inline-flex flex-col justify-start items-start">
          <div className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold leading-5 line-clamp-1">
              Actions
            </div>
          </div>
          {paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="self-stretch px-3 py-2.5 border-b border-border inline-flex justify-center items-center gap-1.5"
            >
              <button className="size-6 flex items-center justify-center hover:opacity-70">
                <Pencil className="size-5 text-primary" />
              </button>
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
