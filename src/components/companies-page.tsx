import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Search, Plus, ChevronDown, CheckCircle2, MinusCircle, PauseCircle } from "lucide-react"

type CompanyStatus = "Active" | "On hold" | "Archived"

interface Company {
  id: string
  name: string
  status: CompanyStatus
  mainContact: string
  escalationContact: string
  projects: string[]
  agents: number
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
]

function StatusBadge({ status }: { status: CompanyStatus }) {
  switch (status) {
    case "Active":
      return (
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-teal-600" />
          <span className="text-foreground">Active</span>
        </div>
      )
    case "On hold":
      return (
        <div className="flex items-center gap-2">
          <PauseCircle className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">On hold</span>
        </div>
      )
    case "Archived":
      return (
        <div className="flex items-center gap-2">
          <MinusCircle className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">Archived</span>
        </div>
      )
  }
}

function ProjectCell({ projects }: { projects: string[] }) {
  if (projects.length === 1) {
    return <span>{projects[0]}</span>
  }

  const additionalCount = projects.length - 1

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="text-left hover:underline cursor-pointer">
          {projects[0]} <span className="text-teal-600">(+{additionalCount})</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-3" align="start">
        <ul className="space-y-1">
          {projects.map((project, index) => (
            <li key={index} className="flex items-center gap-2 text-sm">
              <span className="h-1 w-1 rounded-full bg-foreground" />
              {project}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

export function CompaniesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-foreground">Companies</h1>
          <Button className="bg-[#0d3d4d] hover:bg-[#0a2f3c] text-white">
            <Plus className="h-4 w-4 mr-2" />
            Add Company
          </Button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4 mb-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Project</span>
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
                <SelectItem value="customer-retention">Customer Retention</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Status</span>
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
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Agent</span>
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
        <p className="text-sm text-muted-foreground mb-4">Showing 123 of 456 agents</p>

        {/* Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">
                  <button className="flex items-center gap-1 hover:text-foreground">
                    Company
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead className="w-[180px]">Main Contact</TableHead>
                <TableHead className="w-[180px]">Escalation Contact</TableHead>
                <TableHead className="w-[180px]">Project</TableHead>
                <TableHead className="w-[80px] text-right">Agents</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {companies.map((company) => (
                <TableRow key={company.id}>
                  <TableCell className="font-medium">{company.name}</TableCell>
                  <TableCell>
                    <StatusBadge status={company.status} />
                  </TableCell>
                  <TableCell>{company.mainContact}</TableCell>
                  <TableCell>{company.escalationContact}</TableCell>
                  <TableCell>
                    <ProjectCell projects={company.projects} />
                  </TableCell>
                  <TableCell className="text-right">{company.agents}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="mt-6">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault()
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink 
                  href="#" 
                  isActive={currentPage === 1}
                  onClick={(e) => {
                    e.preventDefault()
                    setCurrentPage(1)
                  }}
                >
                  1
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink 
                  href="#" 
                  isActive={currentPage === 2}
                  onClick={(e) => {
                    e.preventDefault()
                    setCurrentPage(2)
                  }}
                >
                  2
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault()
                    setCurrentPage((prev) => prev + 1)
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  )
}
