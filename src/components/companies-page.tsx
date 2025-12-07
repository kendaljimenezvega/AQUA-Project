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
import { Search, Plus, Edit, Trash2 } from "lucide-react";
import { CreateCompanyModal } from "@/features/companies/components/CreateCompanyModal";
import { EditCompanyModal } from "@/features/companies/components/EditCompanyModal";
import { useCompanies } from "@/features/companies/hooks/useCompanies";
import { deleteCompany } from "@/api/companies";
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
  const { companies, loading, error, refetch } = useCompanies();
  const [searchQuery, setSearchQuery] = useState("");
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

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  const handleDelete = async () => {
    if (!selectedCompany) return;

    setDeleting(true);
    try {
      await deleteCompany(selectedCompany.id);
      showSuccessToast("Company deleted successfully");
      await refetch();
      setDeleteDialogOpen(false);
      setSelectedCompany(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete company";
      showErrorToast(errorMessage);
    } finally {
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

          <Select>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select Project..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="retention-q3">Retention Q3</SelectItem>
              <SelectItem value="sales-outreach">Sales Outreach</SelectItem>
              <SelectItem value="support-desk">Support Desk</SelectItem>
              <SelectItem value="claims-follow-up">Claims Follow-up</SelectItem>
              <SelectItem value="holiday-campaign">Holiday Campaign</SelectItem>
              <SelectItem value="customer-retention">
                Customer Retention
              </SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-32">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="on-hold">On hold</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-36">
              <SelectValue placeholder="All Agents" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Agents</SelectItem>
              <SelectItem value="david-kim">David Kim</SelectItem>
              <SelectItem value="aisha-mohamed">Aisha Mohamed</SelectItem>
              <SelectItem value="priya-sharma">Priya Sharma</SelectItem>
              <SelectItem value="michael-johnson">Michael Johnson</SelectItem>
              <SelectItem value="emma-schneider">Emma Schneider</SelectItem>
            </SelectContent>
          </Select>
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
            onOpenChange={setEditModalOpen}
            company={selectedCompany}
            onSuccess={async () => {
              // Modal closes itself, clear selection and refetch
              setSelectedCompany(null);
              await refetch();
            }}
          />
          <DeleteConfirmationDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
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
