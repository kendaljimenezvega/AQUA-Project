import { useState, useEffect, useCallback } from "react";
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
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Pagination } from "@/components/call-library/pagination";
import { EditAgentModal } from "./EditAgentModal";
import { SentimentIcon } from "@/components/common/SentimentIcon";
import { sentimentConfig } from "@/constants/sentiment";
import { useAgentById } from "@/features/agents/hooks/useAgentById";
import {
  adaptAgentToTeamMemberDetail,
  type TeamMemberDetail,
} from "../utils/teamMemberAdapter";
import { getCalls } from "@/api/calls";
import { handleApiError } from "@/api/client";
import { calculateFlagsFromCalls } from "@/lib/agent-statistics";
import { useMemo } from "react";
import type { CallListItem } from "@/types/call";

// Type for call data used in TeamMemberDetail component
interface TeamMemberCall {
  id: string;
  callId: string;
  dateTime: string;
  agent: string;
  company: string;
  project: string;
  aiScore: number | null;
  flag: "Good" | "Warning" | "Critical" | null;
  sentiment: "Happy" | "Sad" | "Calm" | "Grateful" | "Upset" | null;
  finalScore: number | null;
  status: "complete" | "processing";
}

// Hook to fetch calls for a specific agent
function useCallsByAgentId(agentId: string | undefined) {
  const [calls, setCalls] = useState<TeamMemberCall[]>([]);
  const [callListItems, setCallListItems] = useState<CallListItem[]>([]); // Store raw CallListItem for flag calculation
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCalls = useCallback(async () => {
    if (!agentId) {
      setLoading(false);
      setCalls([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const callItems = await getCalls({ agentId });

      // Map CallListItem to TeamMemberCall format
      const mappedCalls: TeamMemberCall[] = callItems.map((item) => {
        // Determine flag from flags array (highest severity)
        const highestFlag = item.flags.length > 0
          ? item.flags.reduce((highest, flag) => {
              const severity = flag.severity === 'high' ? 3 : flag.severity === 'medium' ? 2 : 1;
              const currentHighest = highest.severity === 'high' ? 3 : highest.severity === 'medium' ? 2 : 1;
              return severity > currentHighest ? flag : highest;
            })
          : null;

        const flagType: "Good" | "Warning" | "Critical" | null = highestFlag
          ? (highestFlag.severity === 'high' ? 'Critical' : highestFlag.severity === 'medium' ? 'Warning' : 'Good')
          : null;

        // Map status: 'done' -> 'complete', others -> 'processing'
        const status: "complete" | "processing" = item.status === 'done' ? 'complete' : 'processing';

        return {
          id: item.id,
          callId: item.callId,
          dateTime: item.dateTime,
          agent: item.agent?.name || 'Unknown',
          company: item.company?.name || 'N/A',
          project: item.project?.name || 'N/A',
          aiScore: item.aiScore,
          flag: flagType,
          sentiment: null, // Sentiment not available in CallListItem response - requires separate API call to get full call details
          finalScore: item.finalScore,
          status,
        };
      });

      setCalls(mappedCalls);
      setCallListItems(callItems); // Store raw CallListItem for flag calculation
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || "Failed to load calls");
      setCalls([]);
      setCallListItems([]);
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    fetchCalls();
  }, [fetchCalls]);

  return { calls, callListItems, loading, error, refetch: fetchCalls };
}

export function TeamMemberDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedScore, setSelectedScore] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const { agent, loading, error, refetch } = useAgentById(id || "");
  const baseTeamMember = agent ? adaptAgentToTeamMemberDetail(agent) : null;
  const { calls: agentCalls, callListItems, loading: callsLoading } = useCallsByAgentId(id);

  // Calculate flags from actual calls data
  const teamMember = useMemo(() => {
    if (!baseTeamMember) return null;

    // Calculate flags from calls if available
    if (callListItems && callListItems.length > 0) {
      const calculatedFlags = calculateFlagsFromCalls(callListItems);
      return {
        ...baseTeamMember,
        flags: calculatedFlags,
      };
    }

    return baseTeamMember;
  }, [baseTeamMember, callListItems]);

  // Loading state
  if (loading || callsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Error state
  if (error || !teamMember) {
    // Check if error is access denied (403/FORBIDDEN) - don't show retry for permission errors
    const isAccessDenied = error?.toLowerCase().includes("access denied") ||
                          error?.toLowerCase().includes("forbidden") ||
                          error?.includes("403");

    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || "Team member not found"}</p>
          <div className="flex gap-2 justify-center">
            {!isAccessDenied && (
              <Button onClick={() => refetch()} variant="outline">
                Retry
              </Button>
            )}
            <Button asChild variant="outline">
              <Link to={ROUTES.TEAMS}>Back to Team</Link>
            </Button>
          </div>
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
      calls={agentCalls}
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
  calls,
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
  calls: TeamMemberCall[];
}) {
  // Filter calls based on search and filters
  const filteredCalls = calls.filter((call) => {
    // Search filter - search by callId, company, or project
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        call.callId.toLowerCase().includes(query) ||
        call.company.toLowerCase().includes(query) ||
        call.project.toLowerCase().includes(query);
      if (!matchesSearch) {
        return false;
      }
    }
    // Company filter - compare against actual company name from API
    if (selectedCompany && selectedCompany !== "all") {
      // Map dropdown values to actual company names (or compare directly if using names)
      const companyMap: Record<string, string> = {
        acme: "Acme Corp",
        softline: "Softline Solutions",
        fintek: "Fintek Global",
      };
      const expectedCompany = companyMap[selectedCompany] || selectedCompany;
      if (call.company !== expectedCompany) {
        return false;
      }
    }
    // Project filter - compare against actual project name from API
    if (selectedProject && selectedProject !== "all") {
      // Map dropdown values to actual project names (or compare directly if using names)
      const projectMap: Record<string, string> = {
        retention: "Retention Q3",
        sales: "Sales Outreach",
        support: "Support Desk",
      };
      const expectedProject = projectMap[selectedProject] || selectedProject;
      if (call.project !== expectedProject) {
        return false;
      }
    }
    // Score filter
    if (selectedScore && selectedScore !== "all") {
      const score = call.finalScore ?? call.aiScore ?? 0;
      if (selectedScore === "high" && score < 80) return false;
      if (selectedScore === "medium" && (score < 60 || score >= 80)) return false;
      if (selectedScore === "low" && score >= 60) return false;
    }
    return true;
  });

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
        Showing {filteredCalls.length} records
      </div>

      {/* Calls Table */}
      <div className="self-stretch">
        <CallsTableForAgent calls={filteredCalls} />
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

// Wrapper component to display calls table
function CallsTableForAgent({ calls }: { calls: TeamMemberCall[] }) {
  const navigate = useNavigate();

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
                ID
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
          {calls.map((call, idx) => (
            <TableRow
              key={call.id}
              className={`hover:bg-transparent cursor-pointer ${
                idx < calls.length - 1 ? "border-b border-border" : ""
              }`}
              onClick={() => handleRowClick(call.callId)}
            >
              <TableCell className="py-2 px-3">
                <div className="text-foreground font-inter text-sm font-normal leading-5 tracking-0 whitespace-nowrap">
                  {call.id}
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
