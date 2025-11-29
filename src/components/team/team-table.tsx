import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react"
import { ScoreBar } from "./score-bar"
import { TrendIndicator } from "./trend-indicator"

interface TeamMember {
  id: string
  name: string
  role: string
  companies: number
  projects: number
  timezone: string
  timezoneLabel: string
  score: number
  trend: "up" | "down" | "neutral"
}

const teamMembers: TeamMember[] = [
  {
    id: "1",
    name: "David Kim",
    role: "Agent",
    companies: 3,
    projects: 6,
    timezone: "America/New_York (UTC-5)",
    timezoneLabel: "Eastern Time",
    score: 84,
    trend: "down",
  },
  {
    id: "2",
    name: "Aisha Mohamed",
    role: "Agent",
    companies: 2,
    projects: 2,
    timezone: "Europe/London (UTC+0)",
    timezoneLabel: "Greenwich Mean Time",
    score: 92,
    trend: "up",
  },
  {
    id: "3",
    name: "Priya Sharma",
    role: "Agent",
    companies: 6,
    projects: 9,
    timezone: "Asia/Tokyo (UTC+9)",
    timezoneLabel: "Japan Standard Time",
    score: 100,
    trend: "neutral",
  },
  {
    id: "4",
    name: "Michael Johnson",
    role: "Shift Lead",
    companies: 5,
    projects: 8,
    timezone: "Australia/Sydney (UTC+10)",
    timezoneLabel: "Australian Eastern Time",
    score: 73,
    trend: "down",
  },
  {
    id: "5",
    name: "Emma Schneider",
    role: "Team Lead",
    companies: 4,
    projects: 5,
    timezone: "America/Mexico_City (UTC-6)",
    timezoneLabel: "Central Standard Time (Mexico)",
    score: 61,
    trend: "up",
  },
  {
    id: "6",
    name: "Oleksandr Shevchenko",
    role: "Agent",
    companies: 1,
    projects: 2,
    timezone: "Europe/Berlin (UTC+1)",
    timezoneLabel: "Central European Time",
    score: 93,
    trend: "neutral",
  },
]

export function TeamTable() {
  const [currentPage, setCurrentPage] = useState(2)
  const totalPages = 10

  return (
    <div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[200px]">
                <button className="flex items-center gap-1 font-medium">
                  Name
                  <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
                </button>
              </TableHead>
              <TableHead className="w-[120px]">Role</TableHead>
              <TableHead className="w-[180px]">Assignments</TableHead>
              <TableHead className="w-[320px]">Timezone</TableHead>
              <TableHead className="w-[200px]">Score</TableHead>
              <TableHead className="w-[80px] text-right">Trend</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teamMembers.map((member) => (
              <TableRow key={member.id}>
                <TableCell className="font-medium">{member.name}</TableCell>
                <TableCell>{member.role}</TableCell>
                <TableCell>
                  {member.companies} Companies / {member.projects} Projects
                </TableCell>
                <TableCell>
                  <span>{member.timezone}</span>
                  <span className="text-teal-600"> — {member.timezoneLabel}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <ScoreBar score={member.score} />
                    <span className="text-sm w-10 text-right">{member.score}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <TrendIndicator trend={member.trend} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-2 mt-6">
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1"
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={currentPage === 1 ? "bg-muted" : ""}
          onClick={() => setCurrentPage(1)}
        >
          1
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={currentPage === 2 ? "border border-border" : ""}
          onClick={() => setCurrentPage(2)}
        >
          2
        </Button>

        <span className="px-2 text-muted-foreground">...</span>

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1"
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
