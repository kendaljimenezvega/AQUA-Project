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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Search,
  Plus,
  CheckCircle2,
  MinusCircle,
  PauseCircle,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ChevronsUpDown,
} from "lucide-react";
import { CreateCompanyModal } from "@/features/companies/components/CreateCompanyModal";

type CompanyStatus = "Active" | "On hold" | "Archived";

interface Company {
  id: string;
  name: string;
  status: CompanyStatus;
  mainContact: string;
  escalationContact: string;
  projects: string[];
  agents: number;
}

const companies: Company[] = [
  {
    id: "1",
    name: "Acme Corp",
    status: "Active",
    mainContact: "David Kim",
    escalationContact: "David Kim",
    projects: ["Retention Q3", "Sales Outreach", "Support Desk"],
    agents: 12,
  },
  {
    id: "2",
    name: "Softline Solutions",
    status: "On hold",
    mainContact: "Aisha Mohamed",
    escalationContact: "Aisha Mohamed",
    projects: ["Sales Outreach"],
    agents: 8,
  },
  {
    id: "3",
    name: "Fintek Global",
    status: "Archived",
    mainContact: "Priya Sharma",
    escalationContact: "Priya Sharma",
    projects: ["Support Desk"],
    agents: 15,
  },
  {
    id: "4",
    name: "HealthPlus Care",
    status: "Active",
    mainContact: "Michael Johnson",
    escalationContact: "Michael Johnson",
    projects: ["Claims Follow-up"],
    agents: 6,
  },
  {
    id: "5",
    name: "BrightCom Retail",
    status: "Active",
    mainContact: "Emma Schneider",
    escalationContact: "Emma Schneider",
    projects: ["Holiday Campaign"],
    agents: 9,
  },
  {
    id: "6",
    name: "OrbitTel",
    status: "Active",
    mainContact: "Oleksandr Shevchenko",
    escalationContact: "Oleksandr Shevchenko",
    projects: ["Customer Retention"],
    agents: 10,
  },
];

function StatusBadge({ status }: { status: CompanyStatus }) {
  switch (status) {
    case "Active":
      return (
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
          <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
            Active
          </div>
        </div>
      );
    case "On hold":
      return (
        <div className="flex items-center gap-1.5">
          <PauseCircle className="h-4 w-4 text-muted-foreground" />
          <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
            On hold
          </div>
        </div>
      );
    case "Archived":
      return (
        <div className="flex items-center gap-1.5">
          <MinusCircle className="h-4 w-4 text-muted-foreground" />
          <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
            Archived
          </div>
        </div>
      );
  }
}

function ProjectCell({ projects }: { projects: string[] }) {
  if (projects.length === 1) {
    return (
      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
        {projects[0]}
      </div>
    );
  }

  const additionalCount = projects.length - 1;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="text-left hover:underline cursor-pointer">
          <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
            {projects[0]}{" "}
            <span className="text-teal-600 dark:text-teal-400">
              (+{additionalCount})
            </span>
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-48 p-3 bg-popover border-border"
        align="start"
      >
        <ul className="space-y-1">
          {projects.map((project, index) => (
            <li
              key={index}
              className="flex items-center gap-2 text-sm text-popover-foreground"
            >
              <span className="h-1 w-1 rounded-full bg-popover-foreground" />
              {project}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export function CompaniesPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(2);
  const [modalOpen, setModalOpen] = useState(false);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCompanies = 456;
  const showingCount = filteredCompanies.length;

  return (
    <div className="flex flex-col items-start space-y-6 bg-background min-h-screen">
      {/* Header Section */}
      <div className="space-y-4 self-stretch">
        <div className="flex justify-between items-start self-stretch">
          <h1 className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
            Companies
          </h1>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Company
          </Button>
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
                      else if (sortDirection === "asc")
                        setSortDirection("desc");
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
                <TableHead className="min-w-[80px] py-3 px-3 text-right">
                  <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                    Agents
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCompanies.map((company, index) => (
                <TableRow
                  key={company.id}
                  onClick={() => navigate(ROUTES.COMPANY_DETAIL(company.id))}
                  className={`hover:bg-muted/50 cursor-pointer ${
                    index < filteredCompanies.length - 1
                      ? "border-b border-border"
                      : ""
                  }`}
                >
                  <TableCell className="py-3 px-3">
                    <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap font-medium">
                      {company.name}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <StatusBadge status={company.status} />
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                      {company.mainContact}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                      {company.escalationContact}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3">
                    <ProjectCell projects={company.projects} />
                  </TableCell>
                  <TableCell className="py-3 px-3 text-right">
                    <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                      {company.agents}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-2 py-6 bg-background">
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1 h-10 px-4 rounded-md"
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="font-medium text-sm text-foreground">
            Previous
          </span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={`w-10 h-10 rounded-md font-medium text-sm text-foreground ${
            currentPage === 1 ? "border border-border" : ""
          }`}
          onClick={() => setCurrentPage(1)}
        >
          1
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={`w-10 h-10 rounded-md font-medium text-sm text-foreground ${
            currentPage === 2 ? "border border-border" : ""
          }`}
          onClick={() => setCurrentPage(2)}
        >
          2
        </Button>

        <div className="w-9 h-9 flex justify-center items-center">
          <MoreHorizontal className="h-6 w-6 text-foreground" />
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1 h-10 px-4 rounded-md"
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          <span className="font-medium text-sm text-foreground">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <CreateCompanyModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => {
          setModalOpen(false);
          // Optionally refresh the page data here
        }}
      />
    </div>
  );
}
