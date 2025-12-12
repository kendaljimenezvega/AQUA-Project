import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Edit, Trash2, Loader2, X } from "lucide-react";
import { CreateCompanyModal } from "@/features/companies/components/CreateCompanyModal";
import { EditCompanyModal } from "@/features/companies/components/EditCompanyModal";
import { useCompanies } from "@/features/companies/hooks/useCompanies";
import { deleteCompany } from "@/api/companies";
import { getProjects } from "@/api/projects";
import { useAgents } from "@/features/agents/hooks/useAgents";
import type { Project } from "@/types";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { canManageEntities } from "@/lib/access-control";
import { TablePagination } from "@/components/common/TablePagination";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { CONFIG } from "@/constants/config";
import { StandardTableHeader } from "@/components/common/StandardTableHeader";
import { StandardTableCell } from "@/components/common/StandardTableCell";
import {
  toggleSort,
  sortItems,
  tableRowClasses,
  type SortDirection,
} from "@/lib/table-utils";

type ColumnId =
  | "name"
  | "status"
  | "mainContact"
  | "escalationContact"
  | "project"
  | "actions";

export function CompaniesPage() {
  const navigate = useNavigate();
  const { companies: companiesFromHook, loading, error, refetch } = useCompanies();
  // Local state to allow optimistic updates
  const [companies, setCompanies] = useState<typeof companiesFromHook>([]);

  // Sync local state with hook state
  useEffect(() => {
    setCompanies(companiesFromHook);
  }, [companiesFromHook]);
  const { agents, loading: agentsLoading } = useAgents();
  const [searchQuery, setSearchQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState<string>("__all__");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [agentFilter, setAgentFilter] = useState<string>("__all__");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingFilters, setLoadingFilters] = useState({
    projects: false,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sortState, setSortState] = useState<{
    sortBy: string | null;
    sortOrder: SortDirection;
  }>({
    sortBy: null,
    sortOrder: null,
  });
  const canManage = canManageEntities();

  const [columnOrder, setColumnOrder] = useState<ColumnId[]>(() => {
    // Initialize with actions column only if canManage
    const baseOrder: ColumnId[] = [
      "name",
      "status",
      "mainContact",
      "escalationContact",
      "project",
    ];
    return canManage ? [...baseOrder, "actions"] : baseOrder;
  });
  const [draggedColumnId, setDraggedColumnId] = useState<ColumnId | null>(null);
  const [draggedOverColumnId, setDraggedOverColumnId] =
    useState<ColumnId | null>(null);

  // Fetch projects on mount
  useEffect(() => {
    const fetchProjects = async () => {
      setLoadingFilters((prev) => ({ ...prev, projects: true }));
      try {
        const projectsData = await getProjects();
        setProjects(Array.isArray(projectsData) ? projectsData : []);
      } catch (err) {
        console.error("Failed to fetch projects:", err);
        setProjects([]);
      } finally {
        setLoadingFilters((prev) => ({ ...prev, projects: false }));
      }
    };

    fetchProjects();
  }, []);

  // Update column order when canManage changes
  useEffect(() => {
    setColumnOrder((prevOrder) => {
      const hasActions = prevOrder.includes("actions");
      if (canManage && !hasActions) {
        return [...prevOrder, "actions"];
      } else if (!canManage && hasActions) {
        return prevOrder.filter((col) => col !== "actions");
      }
      return prevOrder;
    });
  }, [canManage]);

  // Helper function to determine company status based on its projects
  // Status priority: Active > On hold > Archived
  // If company has at least one Active project, it's Active
  // If no Active but has On hold projects, it's On hold
  // If all projects are Archived, it's Archived
  // If company has no projects, return null (doesn't match any status filter)
  const getCompanyStatus = useMemo(() => {
    return (
      companyId: string
    ): "Active" | "On hold" | "Archived" | null => {
      const companyProjects = projects.filter(
        (p) => p.companyId === companyId && p.status
      );

      if (companyProjects.length === 0) {
        // No projects = return null (doesn't match any status filter)
        return null;
      }

      // Check if any project is Active
      const hasActive = companyProjects.some((p) => p.status === "Active");
      if (hasActive) {
        return "Active";
      }

      // Check if any project is On hold
      const hasOnHold = companyProjects.some((p) => p.status === "On hold");
      if (hasOnHold) {
        return "On hold";
      }

      // All projects are Archived
      return "Archived";
    };
  }, [projects]);

  // Filter companies based on search query, project, agent, and status
  const filteredCompanies = useMemo(() => {
    let result = companies;

    // Search filter - filter by company name
    if (searchQuery.trim()) {
      result = result.filter((company) =>
        company.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Project filter - filter companies that have the selected project
    if (projectFilter && projectFilter !== "__all__") {
      const selectedProject = projects.find((p) => p.id === projectFilter);
      if (selectedProject && selectedProject.companyId) {
        result = result.filter(
          (company) => company.id === selectedProject.companyId
        );
      } else {
        // If project doesn't have companyId or project not found, show no matches
        result = [];
      }
    }

    // Agent filter - filter companies that have the selected agent
    if (agentFilter && agentFilter !== "__all__") {
      const selectedAgent = agents.find((a) => a.id === agentFilter);
      if (selectedAgent && selectedAgent.company) {
        result = result.filter(
          (company) => company.name === selectedAgent.company
        );
      } else {
        // If agent doesn't have company or agent not found, show no matches
        result = [];
      }
    }

    // Status filter - determine company status from its projects
    if (statusFilter && statusFilter !== "all") {
      result = result.filter((company) => {
        const companyStatus = getCompanyStatus(company.id);
        // If company has no projects (status is null), it doesn't match any filter
        if (companyStatus === null) {
          return false;
        }
        // Map filter values to status values
        const statusMap: Record<string, "Active" | "On hold" | "Archived"> = {
          active: "Active",
          "on-hold": "On hold",
          archived: "Archived",
        };
        const filterStatus = statusMap[statusFilter];
        return companyStatus === filterStatus;
      });
    }

    return result;
  }, [
    companies,
    searchQuery,
    projectFilter,
    agentFilter,
    statusFilter,
    projects,
    agents,
    getCompanyStatus,
  ]);

  // Sort companies
  const sortedCompanies = useMemo(() => {
    if (!sortState.sortBy || !sortState.sortOrder) {
      return filteredCompanies;
    }

    return sortItems(
      filteredCompanies,
      sortState.sortBy,
      sortState.sortOrder,
      (company, key) => {
        switch (key) {
          case "name":
            return company.name.toLowerCase();
          default:
            return "";
        }
      }
    );
  }, [filteredCompanies, sortState]);

  const totalCompanies = companies.length;
  const showingCount = filteredCompanies.length;

  // Pagination calculations
  const pageSize = CONFIG.PAGINATION.DEFAULT_PAGE_SIZE;
  const totalPages = Math.ceil(sortedCompanies.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedCompanies = sortedCompanies.slice(startIndex, endIndex);

  const handleSort = (column: string) => {
    const newSort = toggleSort(sortState.sortBy, sortState.sortOrder, column);
    setSortState(newSort);
    setCurrentPage(1); // Reset to first page when sorting
  };

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, projectFilter, agentFilter, statusFilter]);

  const handleDelete = async () => {
    if (!selectedCompany) return;

    const companyIdToDelete = selectedCompany.id;
    setDeleting(true);
    try {
      // Delete from API first
      await deleteCompany(companyIdToDelete);

      // Show success message
      showSuccessToast("Company deleted successfully");

      // Clear selection - dialog will close via onOpenChange
      setSelectedCompany(null);

      // Refetch to update the list
      await refetch();

      // Set deleting to false first, then close dialog
      // This ensures onOpenChange can properly handle the close
      setDeleting(false);
      setDeleteDialogOpen(false);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete company";
      showErrorToast(errorMessage);
      // Keep dialog open on error so user can see the error message
      // Don't close it - let user cancel manually
      setDeleting(false);
    }
  };

  const handleEdit = (company: { id: string; name: string }) => {
    setSelectedCompany(company);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (company: { id: string; name: string }) => {
    setSelectedCompany(company);
    setDeleteDialogOpen(true);
  };

  // Drag and drop handlers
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

  // Render column header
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
      isDragging,
      isDraggedOver,
    };

    switch (columnId) {
      case "name":
        return (
          <SortableTableHeader
            key={columnId}
            column="name"
            label="Company"
            sortBy={sortState.sortBy}
            sortOrder={sortState.sortOrder}
            onSort={handleSort}
            minWidth="180px"
            {...dragProps}
          />
        );
      case "status":
        return (
          <StandardTableHeader
            key={columnId}
            label="Status"
            minWidth="120px"
            {...dragProps}
          />
        );
      case "mainContact":
        return (
          <StandardTableHeader
            key={columnId}
            label="Main Contact"
            minWidth="180px"
            {...dragProps}
          />
        );
      case "escalationContact":
        return (
          <StandardTableHeader
            key={columnId}
            label="Escalation Contact"
            minWidth="180px"
            {...dragProps}
          />
        );
      case "project":
        return (
          <StandardTableHeader
            key={columnId}
            label="Project"
            minWidth="180px"
            {...dragProps}
          />
        );
      case "actions":
        return canManage ? (
          <StandardTableHeader
            key={columnId}
            label="Actions"
            minWidth="120px"
            {...dragProps}
          />
        ) : null;
      default:
        return null;
    }
  };

  // Render column cell
  const renderColumnCell = (
    columnId: ColumnId,
    company: (typeof paginatedCompanies)[0]
  ) => {
    switch (columnId) {
      case "name":
        return (
          <StandardTableCell key={columnId} variant="medium">
            {company.name}
          </StandardTableCell>
        );
      case "status":
        return (
          <StandardTableCell key={columnId}>
            <div className="text-muted-foreground">N/A</div>
          </StandardTableCell>
        );
      case "mainContact":
        return (
          <StandardTableCell key={columnId}>
            <div className="text-muted-foreground">N/A</div>
          </StandardTableCell>
        );
      case "escalationContact":
        return (
          <StandardTableCell key={columnId}>
            <div className="text-muted-foreground">N/A</div>
          </StandardTableCell>
        );
      case "project":
        return (
          <StandardTableCell key={columnId}>
            <div className="text-muted-foreground">N/A</div>
          </StandardTableCell>
        );
      case "actions":
        return canManage ? (
          <TableCell
            key={columnId}
            className="py-2 px-2 sm:px-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEdit(company)}
                className="h-8 w-8 p-0"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteClick(company)}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </TableCell>
        ) : null;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-destructive">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start space-y-6 bg-background min-h-screen">
      {/* Header Section */}
      <div className="space-y-4 self-stretch">
        <div className="flex justify-between items-start self-stretch">
          <h1 className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
            Companies
          </h1>
          {canManage && (
            <Button onClick={() => setCreateModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Company
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Project Filter */}
          <div className="relative">
            <Select
              value={projectFilter}
              onValueChange={setProjectFilter}
              disabled={loadingFilters.projects}
            >
              <SelectTrigger className="w-40 h-10 pr-8">
                <SelectValue placeholder="Select Project..." />
              </SelectTrigger>
              <SelectContent>
                {loadingFilters.projects ? (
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
            {projectFilter !== "__all__" && (
              <button
                type="button"
                onClick={() => setProjectFilter("__all__")}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded hover:bg-muted transition-colors z-10"
                aria-label="Clear project filter"
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32 h-10 pr-8">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="on-hold">On hold</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            {statusFilter !== "all" && (
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded hover:bg-muted transition-colors z-10"
                aria-label="Clear status filter"
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {/* Agent Filter */}
          <div className="relative">
            <Select
              value={agentFilter}
              onValueChange={setAgentFilter}
              disabled={agentsLoading}
            >
              <SelectTrigger className="w-36 h-10 pr-8">
                <SelectValue placeholder="All Agents" />
              </SelectTrigger>
              <SelectContent>
                {agentsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <SelectItem value="__all__">All Agents</SelectItem>
                    {agents.map((agent) => (
                      <SelectItem key={agent.id} value={String(agent.id)}>
                        {agent.firstname} {agent.lastname}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
            {agentFilter !== "__all__" && (
              <button
                type="button"
                onClick={() => setAgentFilter("__all__")}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 flex items-center justify-center rounded hover:bg-muted transition-colors z-10"
                aria-label="Clear agent filter"
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="self-stretch text-muted-foreground font-inter text-sm font-normal leading-5">
        Showing {showingCount} of {totalCompanies} companies
      </div>

      {/* Table */}
      <div className="flex items-start self-stretch overflow-x-auto -mx-4 sm:mx-0 py-6">
        <div className="min-w-full px-4 sm:px-0">
          <Table className="w-full">
            <TableHeader>
              <TableRow className={tableRowClasses.header}>
                {columnOrder.map((columnId) => renderColumnHeader(columnId))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedCompanies.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columnOrder.length}
                    className="py-12 text-center"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="text-muted-foreground text-base font-medium">
                        No companies found
                      </div>
                      <div className="text-muted-foreground text-sm">
                        Try adjusting your filter criteria
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedCompanies.map((company, index) => (
                  <TableRow
                    key={company.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${company.name}`}
                    onClick={() => navigate(ROUTES.COMPANY_DETAIL(company.id))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(ROUTES.COMPANY_DETAIL(company.id));
                      }
                    }}
                    className={tableRowClasses.row(
                      index,
                      paginatedCompanies.length
                    )}
                  >
                    {columnOrder.map((columnId) =>
                      renderColumnCell(columnId, company)
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <CreateCompanyModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={async () => {
          // Modal closes itself, just refetch the data
          await refetch();
        }}
      />

      {selectedCompany && (
        <>
          <EditCompanyModal
            open={editModalOpen}
            onOpenChange={(open) => {
              setEditModalOpen(open);
              if (!open) {
                setSelectedCompany(null);
              }
            }}
            company={selectedCompany}
            onSuccess={async () => {
              // Modal closes itself, clear selection and refetch
              setSelectedCompany(null);
              await refetch();
            }}
          />
          <DeleteConfirmationDialog
            open={deleteDialogOpen}
            onOpenChange={(open) => {
              // Prevent closing if delete operation is in progress
              if (!open && deleting) {
                return; // Ignore close attempts during deletion
              }
              setDeleteDialogOpen(open);
              if (!open) {
                // Clear selection when dialog closes (cancel or outside click)
                setSelectedCompany(null);
              }
            }}
            onConfirm={handleDelete}
            entityName={selectedCompany.name}
            entityType="company"
            loading={deleting}
          />
        </>
      )}
    </div>
  );
}
