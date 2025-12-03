import { useState } from "react";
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

interface TeamMember {
  id: string;
  name: string;
  role: string;
  companies: number;
  projects: number;
  timezone: string;
  timezoneLabel: string;
  score: number;
  trend: "up" | "down" | "neutral";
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
];

export function TeamTable() {
  const [currentPage, setCurrentPage] = useState(2);
  const totalPages = 10;
  const navigate = useNavigate();

  const handleRowClick = (memberId: string) => {
    navigate(ROUTES.TEAM_MEMBER_DETAIL(memberId));
  };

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
            {teamMembers.map((member, index) => (
              <TableRow
                key={member.id}
                onClick={() => handleRowClick(member.id)}
                className={`hover:bg-muted/50 cursor-pointer ${
                  index < teamMembers.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <TableCell className="py-3 px-3">
                  <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap font-medium">
                    {member.name}
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                    {member.role}
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                    {member.companies} Companies / {member.projects} Projects
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 line-clamp-1">
                    {member.timezone} — {member.timezoneLabel}
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="flex justify-start items-center gap-3">
                    <ScoreBar score={member.score} />
                    <div className="text-muted-foreground text-sm font-medium font-inter leading-5 whitespace-nowrap flex-shrink-0">
                      {member.score === 100 ? "100" : `${member.score}%`}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="flex justify-center items-center">
                    <TrendIndicator trend={member.trend} />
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
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="text-foreground text-sm font-medium leading-5">
            Previous
          </span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={`w-10 h-10 rounded-md flex justify-center items-center ${
            currentPage === 1
              ? "bg-background border border-border"
              : "hover:bg-accent"
          }`}
          onClick={() => setCurrentPage(1)}
        >
          <span className="text-foreground text-sm font-medium leading-5">
            1
          </span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={`w-10 h-10 rounded-md flex justify-center items-center ${
            currentPage === 2
              ? "bg-background border border-border"
              : "hover:bg-accent"
          }`}
          onClick={() => setCurrentPage(2)}
        >
          <span className="text-foreground text-sm font-medium leading-5">
            2
          </span>
        </Button>

        <div className="size-9 rounded-md flex justify-center items-center">
          <MoreHorizontal className="size-6" />
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-1 h-10 px-4 rounded-md"
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
        >
          <span className="text-foreground text-sm font-medium leading-5">
            Next
          </span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
