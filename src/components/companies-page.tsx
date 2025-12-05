import { useState } from "react";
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
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ChevronsUpDown,
  Edit,
  Trash2,
} from "lucide-react";
import { CreateCompanyModal } from "@/features/companies/components/CreateCompanyModal";
import { EditCompanyModal } from "@/features/companies/components/EditCompanyModal";
import { useCompanies } from "@/features/companies/hooks/useCompanies";
import { deleteCompany } from "@/api/companies";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { canManageEntities } from "@/lib/access-control";



export function CompaniesPage() {
  const navigate = useNavigate();
  const { companies, loading, error, refetch } = useCompanies();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  const canManage = canManageEntities();

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    if (sortDirection === null) return 0;
    const comparison = a.name.localeCompare(b.name);
    return sortDirection === "asc" ? comparison : -comparison;
  });

  const totalCompanies = companies.length;
  const showingCount = filteredCompanies.length;
  
  // Pagination calculations
  const pageSize = 10;
  const totalPages = Math.ceil(sortedCompanies.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedCompanies = sortedCompanies.slice(startIndex, endIndex);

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
      const errorMessage = err instanceof Error ? err.message : "Failed to delete company";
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
      <div className="flex items-start self-stretch overflow-x-auto py-6">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b border-border">
              <TableHead className="min-w-[180px] py-3 px-3">
                <button
                  className="flex items-center gap-2 font-bold text-sm text-muted-foreground"
                  onClick={() => {
                    if (sortDirection === null) setSortDirection("asc");
                    else if (sortDirection === "asc") setSortDirection("desc");
                    else setSortDirection(null);
                  }}
                >
                  Company
                  <ChevronsUpDown className="h-4 w-4 opacity-50" />
                </button>
              </TableHead>
              <TableHead className="min-w-[120px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Status
                </div>
              </TableHead>
              <TableHead className="min-w-[180px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Main Contact
                </div>
              </TableHead>
              <TableHead className="min-w-[180px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Escalation Contact
                </div>
              </TableHead>
              <TableHead className="min-w-[180px] py-3 px-3">
                <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                  Project
                </div>
              </TableHead>
              {canManage && (
                <TableHead className="min-w-[120px] py-3 px-3">
                  <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                    Actions
                  </div>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedCompanies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManage ? 6 : 5} className="py-8">
                  <EmptyState title="No companies found" />
                </TableCell>
              </TableRow>
            ) : (
              paginatedCompanies.map((company, index) => (
                <TableRow
                  key={company.id}
                  className={`${
                    index < paginatedCompanies.length - 1
                      ? "border-b border-border"
                      : ""
                  }`}
                >
                  <TableCell
                    className="py-3 px-3 cursor-pointer"
                    onClick={() => navigate(ROUTES.COMPANY_DETAIL(company.id))}
                  >
                    <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap font-medium">
                      {company.name}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <div className="text-muted-foreground font-inter text-sm font-normal leading-5">
                      N/A
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <div className="text-muted-foreground font-inter text-sm font-normal leading-5">
                      N/A
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <div className="text-muted-foreground font-inter text-sm font-normal leading-5">
                      N/A
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <div className="text-muted-foreground font-inter text-sm font-normal leading-5">
                      N/A
                    </div>
                  </TableCell>
                  {canManage && (
                    <TableCell
                      className="py-3 px-3"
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
                  )}
                </TableRow>
              ))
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
            <span className="font-medium text-sm text-foreground">Previous</span>
          </Button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
            // Show first page, last page, current page, and pages around current
            if (
              page === 1 ||
              page === totalPages ||
              (page >= currentPage - 1 && page <= currentPage + 1)
            ) {
              return (
                <Button
                  key={page}
                  variant="ghost"
                  size="sm"
                  className={`w-10 h-10 rounded-md font-medium text-sm text-foreground ${
                    currentPage === page ? "border border-border" : ""
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              );
            } else if (page === currentPage - 2 || page === currentPage + 2) {
              return (
                <div key={page} className="w-9 h-9 flex justify-center items-center">
                  <MoreHorizontal className="h-6 w-6 text-foreground" />
                </div>
              );
            }
            return null;
          })}

          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-1 h-10 px-4 rounded-md"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            <span className="font-medium text-sm text-foreground">Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <CreateCompanyModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={async () => {
          setCreateModalOpen(false);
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
              setEditModalOpen(false);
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
