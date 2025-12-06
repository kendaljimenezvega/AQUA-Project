import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ScoreBar } from "./score-bar";
import { TrendIndicator } from "./trend-indicator";
import { ROUTES } from "@/constants/routes";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAgents } from "@/features/agents/hooks/useAgents";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { TablePagination } from "@/components/common/TablePagination";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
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
  | "role"
  | "assignments"
  | "timezone"
  | "score"
  | "trend";

const DEFAULT_COLUMN_ORDER: ColumnId[] = [
  "name",
  "role",
  "assignments",
  "timezone",
  "score",
  "trend",
];

interface TeamTableProps {
  searchQuery?: string;
  selectedCompany?: string;
  selectedProject?: string;
  selectedScore?: string;
  refetchTrigger?: number;
}

export function TeamTable({
  searchQuery = "",
  selectedCompany = "all",
  selectedProject = "all",
  selectedScore = "",
  refetchTrigger,
}: TeamTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortState, setSortState] = useState<{
    sortBy: string | null;
    sortOrder: SortDirection;
  }>({
    sortBy: null,
    sortOrder: null,
  });
  const [columnOrder, setColumnOrder] =
    useState<ColumnId[]>(DEFAULT_COLUMN_ORDER);
  const [draggedColumnId, setDraggedColumnId] = useState<ColumnId | null>(null);
  const [draggedOverColumnId, setDraggedOverColumnId] =
    useState<ColumnId | null>(null);
  const itemsPerPage = 10;
  const navigate = useNavigate();
  const { agents, loading, error, refetch } = useAgents();

  // Refetch when trigger changes
  useEffect(() => {
    if (refetchTrigger !== undefined && refetchTrigger > 0) {
      refetch().catch((error) => {
        console.error("Failed to refetch agents:", error);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetchTrigger]);

  // Filter agents based on search and filters
  const filteredAgents = useMemo(() => {
    if (!agents) return [];

    return agents.filter((agent) => {
      // Search filter
      const fullName = `${agent.firstname} ${agent.lastname}`.toLowerCase();
      if (searchQuery && !fullName.includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Company filter
      if (selectedCompany !== "all" && agent.company !== selectedCompany) {
        return false;
      }

      // Project filter
      if (
        selectedProject !== "all" &&
        !agent.project.includes(selectedProject)
      ) {
        return false;
      }

      // Score filter
      if (selectedScore && agent.score !== undefined) {
        if (
          selectedScore === "high" &&
          (agent.score < 90 || agent.score > 100)
        ) {
          return false;
        }
        if (
          selectedScore === "medium" &&
          (agent.score < 70 || agent.score >= 90)
        ) {
          return false;
        }
        if (selectedScore === "low" && agent.score >= 70) {
          return false;
        }
      }

      return true;
    });
  }, [agents, searchQuery, selectedCompany, selectedProject, selectedScore]);

  // Sort agents
  const sortedAgents = useMemo(() => {
    if (!sortState.sortBy || !sortState.sortOrder) {
      return filteredAgents;
    }

    return sortItems(
      filteredAgents,
      sortState.sortBy,
      sortState.sortOrder,
      (agent, key) => {
        switch (key) {
          case "name":
            return `${agent.firstname} ${agent.lastname}`.toLowerCase();
          case "role":
            return agent.role?.toLowerCase() || "";
          case "score":
            return agent.score ?? 0;
          default:
            return "";
        }
      }
    );
  }, [filteredAgents, sortState]);

  // Pagination
  const totalPages = Math.ceil(sortedAgents.length / itemsPerPage);
  const paginatedAgents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedAgents.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedAgents, currentPage, itemsPerPage]);

  const handleSort = (column: string) => {
    const newSort = toggleSort(sortState.sortBy, sortState.sortOrder, column);
    setSortState(newSort);
    setCurrentPage(1); // Reset to first page when sorting
  };

  const handleRowClick = (memberId: string) => {
    navigate(ROUTES.TEAM_MEMBER_DETAIL(memberId));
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
            label="Name"
            sortBy={sortState.sortBy}
            sortOrder={sortState.sortOrder}
            onSort={handleSort}
            minWidth="200px"
            {...dragProps}
          />
        );
      case "role":
        return (
          <StandardTableHeader
            key={columnId}
            label="Role"
            minWidth="120px"
            {...dragProps}
          />
        );
      case "assignments":
        return (
          <StandardTableHeader
            key={columnId}
            label="Assignments"
            minWidth="200px"
            {...dragProps}
          />
        );
      case "timezone":
        return (
          <StandardTableHeader
            key={columnId}
            label="Timezone"
            minWidth="300px"
            {...dragProps}
          />
        );
      case "score":
        return (
          <StandardTableHeader
            key={columnId}
            label="Score"
            minWidth="250px"
            {...dragProps}
          />
        );
      case "trend":
        return (
          <StandardTableHeader
            key={columnId}
            label="Trend"
            minWidth="80px"
            {...dragProps}
          />
        );
      default:
        return null;
    }
  };

  // Render column cell
  const renderColumnCell = (
    columnId: ColumnId,
    agent: (typeof paginatedAgents)[0]
  ) => {
    const fullName = `${agent.firstname} ${agent.lastname}`;
    const projectsCount = agent.project?.length || 0;
    const companiesCount = agent.company ? 1 : 0;
    const score = agent.score ?? 0;
    const trend = agent.trend ?? "neutral";
    const timezone = agent.timezone || "Not set";
    const timezoneLabel = agent.timezoneDisplay || "";

    switch (columnId) {
      case "name":
        return (
          <StandardTableCell key={columnId} variant="medium">
            {fullName}
          </StandardTableCell>
        );
      case "role":
        return (
          <StandardTableCell key={columnId}>{agent.role}</StandardTableCell>
        );
      case "assignments":
        return (
          <StandardTableCell key={columnId}>
            {companiesCount} {companiesCount === 1 ? "Company" : "Companies"} /{" "}
            {projectsCount} {projectsCount === 1 ? "Project" : "Projects"}
          </StandardTableCell>
        );
      case "timezone":
        return (
          <StandardTableCell key={columnId}>
            <div className="line-clamp-1">
              {timezoneLabel ? `${timezone} — ${timezoneLabel}` : timezone}
            </div>
          </StandardTableCell>
        );
      case "score":
        return (
          <TableCell key={columnId} className="py-2 px-2 sm:px-3">
            <div className="flex justify-start items-center gap-3">
              <ScoreBar score={score} />
              <div className="text-muted-foreground text-sm font-medium font-inter leading-5 whitespace-nowrap flex-shrink-0">
                {score === 100 ? "100" : `${score}%`}
              </div>
            </div>
          </TableCell>
        );
      case "trend":
        return (
          <TableCell key={columnId} className="py-2 px-2 sm:px-3">
            <div className="flex justify-center items-center">
              <TrendIndicator trend={trend} />
            </div>
          </TableCell>
        );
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
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-stretch w-full">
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
              {paginatedAgents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="text-muted-foreground text-base font-medium">
                        No agents found
                      </div>
                      <div className="text-muted-foreground text-sm">
                        Try adjusting your filter criteria
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedAgents.map((agent, index) => (
                  <TableRow
                    key={agent.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${agent.firstname} ${agent.lastname}`}
                    onClick={() => handleRowClick(agent.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleRowClick(agent.id);
                      }
                    }}
                    className={tableRowClasses.row(
                      index,
                      paginatedAgents.length
                    )}
                  >
                    {columnOrder.map((columnId) =>
                      renderColumnCell(columnId, agent)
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
    </div>
  );
}
