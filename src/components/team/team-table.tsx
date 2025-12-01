import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, MoreHorizontal, ChevronsUpDown } from "lucide-react"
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
    <div className="flex flex-col items-stretch">
      <div className="flex items-start">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b border-border">
              <TableHead className="w-[263px] py-3 px-3">
                <button className="flex items-center gap-2 font-bold text-sm text-muted-foreground">
                  Name
                  <ChevronsUpDown className="h-4 w-4 opacity-50" />
                </button>
              </TableHead>
              <TableHead className="w-[143px] py-3 px-3 font-bold text-sm text-muted-foreground">Role</TableHead>
              <TableHead className="w-[238px] py-3 px-3 font-bold text-sm text-muted-foreground">Assignments</TableHead>
              <TableHead className="w-[463px] py-3 px-3 font-bold text-sm text-muted-foreground">Timezone</TableHead>
              <TableHead className="w-[299px] py-3 px-3 font-bold text-sm text-muted-foreground">Score</TableHead>
              <TableHead className="w-[66px] py-3 px-3 font-bold text-sm text-muted-foreground">Trend</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teamMembers.map((member, index) => (
              <TableRow
                key={member.id}
                className={`hover:bg-transparent ${index < teamMembers.length - 1 ? 'border-b border-border' : ''}`}
              >
                <TableCell className="py-3 px-3 text-sm text-foreground truncate">{member.name}</TableCell>
                <TableCell className="py-3 px-3 text-sm text-foreground">{member.role}</TableCell>
                <TableCell className="py-3 px-3 text-sm text-foreground truncate">
                  {member.companies} Companies / {member.projects} Projects
                </TableCell>
                <TableCell className="py-3 px-3 text-sm text-foreground truncate">
                  <span className="italic">{member.timezone} — {member.timezoneLabel}</span>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="flex items-center gap-3">
                    <ScoreBar score={member.score} />
                    <span className="text-sm text-muted-foreground font-medium w-10 text-right">{member.score}%</span>
                  </div>
                </TableCell>
                <TableCell className="py-2.5 px-3">
                  <div className="flex justify-center items-center gap-1.5">
                    <TrendIndicator trend={member.trend} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-center items-center gap-2 py-6 bg-background">
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1 h-10 px-4 rounded-md"
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="font-medium text-sm text-foreground">Previous</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="w-10 h-10 rounded-md font-medium text-sm text-foreground"
          onClick={() => setCurrentPage(1)}
        >
          1
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={`w-10 h-10 rounded-md font-medium text-sm text-foreground ${
            currentPage === 2 ? 'border border-border' : ''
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
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
        >
          <span className="font-medium text-sm text-foreground">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
