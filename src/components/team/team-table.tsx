import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ChevronsUpDown,
} from "lucide-react";
import { ScoreBar } from "./score-bar";
import { TrendIndicator } from "./trend-indicator";
import { ROUTES } from "@/constants/routes";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useAgents } from "@/features/agents/hooks/useAgents";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";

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
  const itemsPerPage = 10;
  const navigate = useNavigate();
  const { agents, loading, error, refetch } = useAgents();

  // Refetch when trigger changes
  useEffect(() => {
    if (refetchTrigger !== undefined && refetchTrigger > 0) {
      refetch();
    }
  }, [refetchTrigger, refetch]);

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

  // Pagination
  const totalPages = Math.ceil(filteredAgents.length / itemsPerPage);
  const paginatedAgents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAgents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAgents, currentPage, itemsPerPage]);

  const handleRowClick = (memberId: string) => {
    navigate(ROUTES.TEAM_MEMBER_DETAIL(memberId));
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
      <div className="flex items-start self-stretch overflow-x-auto py-6">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b border-border">
              <TableHead className="min-w-[200px] py-3 px-3">
                <button
                  className="flex items-center gap-2 font-bold text-sm text-muted-foreground"
                  onClick={() => {}}
                >
                  Name
                  <ChevronsUpDown className="h-4 w-4 opacity-50" />
                </button>
              </TableHead>
              <TableHead className="min-w-[120px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Role
                </div>
              </TableHead>
              <TableHead className="min-w-[200px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Assignments
                </div>
              </TableHead>
              <TableHead className="min-w-[300px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Timezone
                </div>
              </TableHead>
              <TableHead className="min-w-[250px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Score
                </div>
              </TableHead>
              <TableHead className="min-w-[80px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Trend
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedAgents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8">
                  <EmptyState title="No agents found" />
                </TableCell>
              </TableRow>
            ) : (
              paginatedAgents.map((agent, index) => {
                const fullName = `${agent.firstname} ${agent.lastname}`;
                const projectsCount = agent.project?.length || 0;
                const companiesCount = agent.company ? 1 : 0;
                const score = agent.score ?? 0;
                const trend = agent.trend ?? "neutral";
                const timezone = agent.timezone || "Not set";
                const timezoneLabel = agent.timezoneDisplay || "";

                return (
                  <TableRow
                    key={agent.id}
                    onClick={() => handleRowClick(agent.id)}
                    className={`hover:bg-muted/50 cursor-pointer ${
                      index < paginatedAgents.length - 1
                        ? "border-b border-border"
                        : ""
                    }`}
                  >
                    <TableCell className="py-3 px-3">
                      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap font-medium">
                        {fullName}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-3">
                      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                        {agent.role}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-3">
                      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                        {companiesCount}{" "}
                        {companiesCount === 1 ? "Company" : "Companies"} /{" "}
                        {projectsCount}{" "}
                        {projectsCount === 1 ? "Project" : "Projects"}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-3">
                      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 line-clamp-1">
                        {timezoneLabel
                          ? `${timezone} — ${timezoneLabel}`
                          : timezone}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-3">
                      <div className="flex justify-start items-center gap-3">
                        <ScoreBar score={score} />
                        <div className="text-muted-foreground text-sm font-medium font-inter leading-5 whitespace-nowrap flex-shrink-0">
                          {score === 100 ? "100" : `${score}%`}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-3">
                      <div className="flex justify-center items-center">
                        <TrendIndicator trend={trend} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 py-6 bg-background">
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-1 h-10 px-4 rounded-md"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="text-foreground text-sm font-medium leading-5">
              Previous
            </span>
          </Button>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const pageNum = i + 1;
            return (
              <Button
                key={pageNum}
                variant="ghost"
                size="sm"
                className={`w-10 h-10 rounded-md flex justify-center items-center ${
                  currentPage === pageNum
                    ? "bg-background border border-border"
                    : "hover:bg-accent"
                }`}
                onClick={() => setCurrentPage(pageNum)}
              >
                <span className="text-foreground text-sm font-medium leading-5">
                  {pageNum}
                </span>
              </Button>
            );
          })}

          {totalPages > 5 && (
            <>
              <div className="size-9 rounded-md flex justify-center items-center">
                <MoreHorizontal className="size-6" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                className={`w-10 h-10 rounded-md flex justify-center items-center ${
                  currentPage === totalPages
                    ? "bg-background border border-border"
                    : "hover:bg-accent"
                }`}
                onClick={() => setCurrentPage(totalPages)}
              >
                <span className="text-foreground text-sm font-medium leading-5">
                  {totalPages}
                </span>
              </Button>
            </>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-1 h-10 px-4 rounded-md"
            onClick={() =>
              setCurrentPage(Math.min(totalPages, currentPage + 1))
            }
            disabled={currentPage >= totalPages}
          >
            <span className="text-foreground text-sm font-medium leading-5">
              Next
            </span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
