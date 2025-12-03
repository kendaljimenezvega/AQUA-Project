import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { ChevronLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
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
import { Pagination } from "@/components/call-library/pagination";
import { EditAgentModal } from "./EditAgentModal";
import {
  SentimentIcon,
  sentimentConfig,
} from "@/components/common/SentimentIcon";

interface TeamMemberDetail {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  timezone: string;
  supervisor: string;
  teamLead: string;
  companies: string[];
  projects: string[];
  flags: {
    good: number;
    warning: number;
    critical: number;
  };
  score: number;
}

// Dummy data for team members
const teamMembersData: Record<string, TeamMemberDetail> = {
  "1": {
    id: "1",
    name: "David Kim",
    role: "Agent",
    email: "davidkim@company.com",
    phone: "(+01) 123 456 7890",
    location: "Bogotá, Colombia",
    timezone: "GMT-5",
    supervisor: "Maria Torres",
    teamLead: "L. Fernández",
    companies: ["Acme"],
    projects: ["Retention"],
    flags: {
      good: 84,
      warning: 24,
      critical: 12,
    },
    score: 78,
  },
  "2": {
    id: "2",
    name: "Aisha Mohamed",
    role: "Agent",
    email: "aishamohamed@company.com",
    phone: "(+44) 123 456 7890",
    location: "London, UK",
    timezone: "GMT+0",
    supervisor: "John Smith",
    teamLead: "L. Fernández",
    companies: ["Softline Solutions"],
    projects: ["Sales Outreach"],
    flags: {
      good: 92,
      warning: 15,
      critical: 8,
    },
    score: 92,
  },
  "3": {
    id: "3",
    name: "Priya Sharma",
    role: "Agent",
    email: "priyasharma@company.com",
    phone: "(+81) 123 456 7890",
    location: "Tokyo, Japan",
    timezone: "GMT+9",
    supervisor: "Maria Torres",
    teamLead: "L. Fernández",
    companies: ["Fintek Global"],
    projects: ["Support Desk"],
    flags: {
      good: 100,
      warning: 0,
      critical: 0,
    },
    score: 100,
  },
};

// Get calls filtered by agent name
function getCallsForAgent(agentName: string) {
  // This would normally come from an API, but for now we'll filter dummy data
  const allCalls = [
    {
      id: "01234",
      callId: "01234",
      dateTime: "2025-09-12 10:34",
      agent: "David Kim",
      company: "Acme Corp",
      project: "Retention Q3",
      aiScore: 78,
      flag: "Good" as const,
      sentiment: "Happy" as const,
      finalScore: 78,
      status: "complete" as const,
    },
    {
      id: "01235",
      callId: "01235",
      dateTime: "2025-09-12 11:05",
      agent: "David Kim",
      company: "Acme Corp",
      project: "Retention Q3",
      aiScore: 82,
      flag: "Good" as const,
      sentiment: "Calm" as const,
      finalScore: 82,
      status: "complete" as const,
    },
    {
      id: "01236",
      callId: "01236",
      dateTime: "2025-09-11 16:47",
      agent: "David Kim",
      company: "Acme Corp",
      project: "Sales Outreach",
      aiScore: 75,
      flag: "Warning" as const,
      sentiment: "Sad" as const,
      finalScore: 75,
      status: "complete" as const,
    },
    {
      id: "01237",
      callId: "01237",
      dateTime: "2025-09-11 09:22",
      agent: "Aisha Mohamed",
      company: "Softline Solutions",
      project: "Sales Outreach",
      aiScore: 70,
      flag: "Good" as const,
      sentiment: "Calm" as const,
      finalScore: 60,
      status: "complete" as const,
    },
    {
      id: "01238",
      callId: "01238",
      dateTime: "2025-09-10 14:15",
      agent: "Aisha Mohamed",
      company: "Softline Solutions",
      project: "Sales Outreach",
      aiScore: 78,
      flag: "Warning" as const,
      sentiment: "Grateful" as const,
      finalScore: 80,
      status: "complete" as const,
    },
  ];
  return allCalls.filter((call) => call.agent === agentName);
}

export function TeamMemberDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedScore, setSelectedScore] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const teamMember = id ? teamMembersData[id] : null;

  if (!teamMember) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-destructive mb-4">Team member not found</p>
          <Button asChild>
            <Link to={ROUTES.TEAMS}>Back to Team</Link>
          </Button>
        </div>
      </div>
    );
  }

  const initials = teamMember.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <TeamMemberDetailContent
      teamMember={teamMember}
      initials={initials}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      selectedCompany={selectedCompany}
      setSelectedCompany={setSelectedCompany}
      selectedProject={selectedProject}
      setSelectedProject={setSelectedProject}
      selectedScore={selectedScore}
      setSelectedScore={setSelectedScore}
      modalOpen={modalOpen}
      setModalOpen={setModalOpen}
    />
  );
}

function TeamMemberDetailContent({
  teamMember,
  initials,
  searchQuery,
  setSearchQuery,
  selectedCompany,
  setSelectedCompany,
  selectedProject,
  setSelectedProject,
  selectedScore,
  setSelectedScore,
  modalOpen,
  setModalOpen,
}: {
  teamMember: TeamMemberDetail;
  initials: string;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  selectedCompany: string;
  setSelectedCompany: (value: string) => void;
  selectedProject: string;
  setSelectedProject: (value: string) => void;
  selectedScore: string;
  setSelectedScore: (value: string) => void;
  modalOpen: boolean;
  setModalOpen: (value: boolean) => void;
}) {
  const callsForAgent = getCallsForAgent(teamMember.name);

  return (
    <div className="flex flex-col items-start space-y-6 bg-background min-h-screen">
      {/* Back Button */}
      <Link
        to={ROUTES.TEAMS}
        className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
        <span className="text-sm font-medium">Back to Team</span>
      </Link>

      {/* Team Member Information Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 self-stretch">
        {/* Team Member Card */}
        <div className="bg-background border border-input rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-[#2563eb] flex items-center justify-center text-white text-2xl font-semibold">
              {initials}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-semibold text-foreground mb-1">
                {teamMember.name}
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                {teamMember.role}
              </p>
              <div className="space-y-2 text-sm">
                <div className="text-foreground">
                  <span className="text-muted-foreground">Email: </span>
                  {teamMember.email}
                </div>
                <div className="text-foreground">
                  <span className="text-muted-foreground">Phone: </span>
                  {teamMember.phone}
                </div>
                <div className="text-foreground">
                  <span className="text-muted-foreground">Location: </span>
                  {teamMember.location} ({teamMember.timezone})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Supervisor/Project Card */}
        <div className="bg-background border border-input rounded-lg p-6">
          <div className="space-y-4">
            <div>
              <span className="text-sm text-muted-foreground">
                Supervisor:{" "}
              </span>
              <span className="text-sm font-medium text-foreground">
                {teamMember.supervisor}
              </span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Team Lead: </span>
              <span className="text-sm font-medium text-foreground">
                {teamMember.teamLead}
              </span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">
                Company/Projects:{" "}
              </span>
              <span className="text-sm font-medium text-foreground">
                {teamMember.companies.join(", ")},{" "}
                {teamMember.projects.join(", ")}
              </span>
            </div>
          </div>
        </div>

        {/* Performance Metrics Cards */}
        <div className="flex flex-col gap-4">
          <div className="flex justify-end mb-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(true)}
              className="gap-2"
            >
              <Pencil className="h-4 w-4" />
              Edit Agent
            </Button>
          </div>
          <div className="bg-background border border-input rounded-lg p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Flags
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <svg
                  className="w-6 h-6"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM12.293 7.29297C12.6835 6.90248 13.3165 6.90246 13.707 7.29297C14.0975 7.68348 14.0975 8.31652 13.707 8.70703L9.70703 12.707C9.31652 13.0975 8.6835 13.0975 8.29297 12.707L6.29297 10.707C5.90244 10.3165 5.90244 9.68349 6.29297 9.29297C6.6835 8.90248 7.31652 8.90246 7.70703 9.29297L9 10.5859L12.293 7.29297Z"
                    fill="#009951"
                  />
                </svg>
                <span className="text-2xl font-semibold text-foreground">
                  {teamMember.flags.good}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="w-6 h-6"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM10.0098 13C10.5621 13 11.0098 13.4477 11.0098 14C11.0098 14.5523 10.5621 15 10.0098 15H10C9.44771 15 9 14.5523 9 14C9 13.4477 9.44771 13 10 13H10.0098ZM10 5C10.5523 5 11 5.44772 11 6V10C11 10.5523 10.5523 11 10 11C9.44771 11 9 10.5523 9 10V6C9 5.44772 9.44771 5 10 5Z"
                    fill="#FC8600"
                  />
                </svg>
                <span className="text-2xl font-semibold text-foreground">
                  {teamMember.flags.warning}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="w-6 h-6"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM14 9C14.5523 9 15 9.44771 15 10C15 10.5523 14.5523 11 14 11H6C5.44772 11 5 10.5523 5 10C5 9.44771 5.44772 9 6 9H14Z"
                    fill="#EC221F"
                  />
                </svg>
                <span className="text-2xl font-semibold text-foreground">
                  {teamMember.flags.critical}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-background border border-input rounded-lg p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Score
            </h3>
            <div className="text-[30px] font-semibold text-foreground">
              {teamMember.score}
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="flex items-center gap-4 self-stretch flex-wrap">
        <div className="relative flex-1 min-w-[300px]">
          <Input
            type="text"
            placeholder="Search Call..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 h-10"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        </div>

        <div className="flex-shrink-0">
          <Select value={selectedCompany} onValueChange={setSelectedCompany}>
            <SelectTrigger className="w-[204px] h-10">
              <SelectValue placeholder="Select Company..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="acme">Acme Corp</SelectItem>
              <SelectItem value="softline">Softline Solutions</SelectItem>
              <SelectItem value="fintek">Fintek Global</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-shrink-0">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[204px] h-10">
              <SelectValue placeholder="Select Project..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="retention">Retention Q3</SelectItem>
              <SelectItem value="sales">Sales Outreach</SelectItem>
              <SelectItem value="support">Support Desk</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-shrink-0">
          <Select value={selectedScore} onValueChange={setSelectedScore}>
            <SelectTrigger className="w-[204px] h-10">
              <SelectValue placeholder="Select Score..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">High (80-100)</SelectItem>
              <SelectItem value="medium">Medium (60-79)</SelectItem>
              <SelectItem value="low">Low (0-59)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Records Count */}
      <div className="self-stretch text-muted-foreground font-inter text-sm font-normal leading-5">
        Showing {callsForAgent.length} records
      </div>

      {/* Calls Table - Note: We'll need to modify CallsTable to accept filtered data */}
      <div className="self-stretch">
        <CallsTableForAgent agentName={teamMember.name} />
      </div>

      {/* Pagination */}
      <Pagination />

      {/* Edit Agent Modal */}
      <EditAgentModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        teamMember={teamMember}
      />
    </div>
  );
}

// Wrapper component to filter calls by agent
function CallsTableForAgent({ agentName }: { agentName: string }) {
  const navigate = useNavigate();
  const filteredCalls = getCallsForAgent(agentName);

  const handleRowClick = (callId: string) => {
    navigate(ROUTES.CALL_DETAIL(callId));
  };

  return (
    <div className="flex items-start self-stretch overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-b border-border">
            <TableHead className="min-w-[100px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Call ID
              </div>
            </TableHead>
            <TableHead className="min-w-[150px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Date / Time
              </div>
            </TableHead>
            <TableHead className="min-w-[200px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Company
              </div>
            </TableHead>
            <TableHead className="min-w-[200px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Project
              </div>
            </TableHead>
            <TableHead className="min-w-[100px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                AI Score
              </div>
            </TableHead>
            <TableHead className="min-w-[120px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Flag
              </div>
            </TableHead>
            <TableHead className="min-w-[120px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Sentiment
              </div>
            </TableHead>
            <TableHead className="min-w-[140px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Final Score
              </div>
            </TableHead>
            <TableHead className="min-w-[90px] py-2 px-3">
              <div className="text-muted-foreground font-inter text-sm font-bold leading-5 tracking-0 whitespace-nowrap">
                Actions
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredCalls.map((call, idx) => (
            <TableRow
              key={call.id}
              className={`hover:bg-transparent cursor-pointer ${
                idx < filteredCalls.length - 1 ? "border-b border-border" : ""
              }`}
              onClick={() => handleRowClick(call.callId)}
            >
              <TableCell className="py-2 px-3">
                <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                  {call.callId}
                </div>
              </TableCell>
              <TableCell className="py-2 px-3">
                <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                  {call.dateTime}
                </div>
              </TableCell>
              <TableCell className="py-2 px-3">
                <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                  {call.company}
                </div>
              </TableCell>
              <TableCell className="py-2 px-3">
                <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                  {call.project}
                </div>
              </TableCell>
              <TableCell className="py-2 px-3">
                <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                  {call.aiScore ?? "-"}
                </div>
              </TableCell>
              <TableCell className="py-2 px-3">
                <FlagBadge flag={call.flag} />
              </TableCell>
              <TableCell className="py-2 px-3">
                <SentimentBadge sentiment={call.sentiment} />
              </TableCell>
              <TableCell className="py-2 px-3">
                <FinalScoreCell finalScore={call.finalScore} />
              </TableCell>
              <TableCell
                className="py-2 px-3"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-center items-center">
                  <svg
                    className="w-6 h-6"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-muted-foreground"
                    />
                    <path
                      d="M10 8L16 12L10 16V8Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-muted-foreground"
                    />
                  </svg>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function FlagBadge({ flag }: { flag: "Good" | "Warning" | "Critical" | null }) {
  if (!flag) return <span className="text-muted-foreground">-</span>;

  if (flag === "Good") {
    return (
      <div className="flex items-center gap-1.5">
        <svg
          className="w-5 h-5"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM12.293 7.29297C12.6835 6.90248 13.3165 6.90246 13.707 7.29297C14.0975 7.68348 14.0975 8.31652 13.707 8.70703L9.70703 12.707C9.31652 13.0975 8.6835 13.0975 8.29297 12.707L6.29297 10.707C5.90244 10.3165 5.90244 9.68349 6.29297 9.29297C6.6835 8.90248 7.31652 8.90246 7.70703 9.29297L9 10.5859L12.293 7.29297Z"
            fill="#009951"
          />
        </svg>
        <span className="text-foreground font-inter text-sm font-normal leading-5">
          Good
        </span>
      </div>
    );
  }

  if (flag === "Warning") {
    return (
      <div className="flex items-center gap-1.5">
        <svg
          className="w-5 h-5"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM10.0098 13C10.5621 13 11.0098 13.4477 11.0098 14C11.0098 14.5523 10.5621 15 10.0098 15H10C9.44771 15 9 14.5523 9 14C9 13.4477 9.44771 13 10 13H10.0098ZM10 5C10.5523 5 11 5.44772 11 6V10C11 10.5523 10.5523 11 10 11C9.44771 11 9 10.5523 9 10V6C9 5.44772 9.44771 5 10 5Z"
            fill="#FC8600"
          />
        </svg>
        <span className="text-foreground font-inter text-sm font-normal leading-5">
          Warning
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <svg
        className="w-5 h-5"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM14 9C14.5523 9 15 9.44771 15 10C15 10.5523 14.5523 11 14 11H6C5.44772 11 5 10.5523 5 10C5 9.44771 5.44772 9 6 9H14Z"
          fill="#EC221F"
        />
      </svg>
      <span className="text-foreground font-inter text-sm font-normal leading-5">
        Critical
      </span>
    </div>
  );
}

function SentimentBadge({
  sentiment,
}: {
  sentiment: "Happy" | "Sad" | "Calm" | "Grateful" | "Upset" | null;
}) {
  if (!sentiment) {
    return (
      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
        -
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <SentimentIcon type={sentiment} color={sentimentConfig[sentiment].bg} />
      <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
        {sentiment}
      </div>
    </div>
  );
}

function FinalScoreCell({ finalScore }: { finalScore: number | null }) {
  if (finalScore === null) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 flex items-center justify-center">
          <svg
            className="w-5 h-5 animate-spin"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="10"
              cy="10"
              r="8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="32"
              strokeDashoffset="32"
              className="text-muted-foreground"
            >
              <animate
                attributeName="stroke-dasharray"
                dur="2s"
                values="0 32;16 16;0 32;0 32"
                repeatCount="indefinite"
              />
              <animate
                attributeName="stroke-dashoffset"
                dur="2s"
                values="0;-16;-32;-32"
                repeatCount="indefinite"
              />
            </circle>
          </svg>
        </div>
        <span className="text-muted-foreground text-sm">Processing</span>
      </div>
    );
  }

  let icon;

  if (finalScore >= 80) {
    icon = (
      <svg
        className="w-5 h-5"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM12.293 7.29297C12.6835 6.90248 13.3165 6.90246 13.707 7.29297C14.0975 7.68348 14.0975 8.31652 13.707 8.70703L9.70703 12.707C9.31652 13.0975 8.6835 13.0975 8.29297 12.707L6.29297 10.707C5.90244 10.3165 5.90244 9.68349 6.29297 9.29297C6.6835 8.90248 7.31652 8.90246 7.70703 9.29297L9 10.5859L12.293 7.29297Z"
          fill="#009951"
        />
      </svg>
    );
  } else if (finalScore >= 60) {
    icon = (
      <svg
        className="w-5 h-5"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM10.0098 13C10.5621 13 11.0098 13.4477 11.0098 14C11.0098 14.5523 10.5621 15 10.0098 15H10C9.44771 15 9 14.5523 9 14C9 13.4477 9.44771 13 10 13H10.0098ZM10 5C10.5523 5 11 5.44772 11 6V10C11 10.5523 10.5523 11 10 11C9.44771 11 9 10.5523 9 10V6C9 5.44772 9.44771 5 10 5Z"
          fill="#FC8600"
        />
      </svg>
    );
  } else {
    icon = (
      <svg
        className="w-5 h-5"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M10 2L2 18H18L10 2Z" fill="#EC221F" />
      </svg>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {icon}
      <span className="text-foreground font-inter text-sm font-normal leading-5">
        {finalScore}
      </span>
    </div>
  );
}
