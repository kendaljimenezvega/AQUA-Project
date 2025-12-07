import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import {
  ArrowLeft,
  Pencil,
  FolderKanban,
  Users,
  BarChart3,
  CheckCircle2,
  PauseCircle,
  MinusCircle,
  Clock,
  TrendingUp,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ProjectsTab } from "./ProjectsTab";
import { AgentsTab } from "./AgentsTab";
import { CreateProjectModal } from "@/features/projects/components/CreateProjectModal";
import { useCompanyById } from "../hooks/useCompanyById";
import {
  adaptCompanyToDetailData,
  type CompanyDetailData,
} from "../utils/companyAdapter";

type CompanyStatus = "Active" | "On hold" | "Archived";
type TabType = "overview" | "projects" | "agents";

function StatusBadge({ status }: { status: CompanyStatus }) {
  switch (status) {
    case "Active":
      return (
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
          <div className="text-foreground text-sm font-normal leading-5 whitespace-nowrap">
            Active
          </div>
        </div>
      );
    case "On hold":
      return (
        <div className="flex items-center gap-1.5">
          <PauseCircle className="h-4 w-4 text-muted-foreground" />
          <div className="text-foreground text-sm font-normal leading-5 whitespace-nowrap">
            On hold
          </div>
        </div>
      );
    case "Archived":
      return (
        <div className="flex items-center gap-1.5">
          <MinusCircle className="h-4 w-4 text-muted-foreground" />
          <div className="text-foreground text-sm font-normal leading-5 whitespace-nowrap">
            Archived
          </div>
        </div>
      );
  }
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  trend?: React.ReactNode;
}) {
  return (
    <Card className="flex-1 shadow-sm">
      <CardContent className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <Icon className="h-6 w-6 text-foreground" />
          <div className="text-foreground text-xl font-semibold leading-7">
            {label}
          </div>
          <div className="text-foreground text-3xl font-semibold leading-9">
            {value}
          </div>
          {trend}
        </div>
      </CardContent>
    </Card>
  );
}

function ProgressBar({ progress }: { progress: number }) {
  const getProgressColor = () => {
    if (progress === 100) return "bg-green-500";
    if (progress >= 90) return "bg-green-500";
    if (progress >= 80) return "bg-orange-500";
    return "bg-primary";
  };

  return (
    <div className="flex-1 flex items-center gap-3">
      <div className="flex-1 h-4 relative rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={`h-4 rounded-full ${getProgressColor()}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-muted-foreground text-sm font-medium leading-5">
        {progress}%
      </div>
    </div>
  );
}

export function CompanyDetail() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] =
    useState(false);

  const { company: apiCompany, loading, error, refetch } = useCompanyById(
    id || ""
  );
  const company = apiCompany ? adaptCompanyToDetailData(apiCompany) : null;

  // Debug logging
  console.log("[CompanyDetail] ID:", id);
  console.log("[CompanyDetail] Loading:", loading);
  console.log("[CompanyDetail] Error:", error);
  console.log("[CompanyDetail] API Company:", apiCompany);
  console.log("[CompanyDetail] Adapted Company:", company);

  // Loading state
  if (loading) {
    return (
      <div className="w-full px-5 py-6 flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Error state
  if (error || !company) {
    // Check if error is access denied (403/FORBIDDEN) - don't show retry for permission errors
    const isAccessDenied = error?.toLowerCase().includes("access denied") ||
                          error?.toLowerCase().includes("forbidden") ||
                          error?.includes("403");

    return (
      <div className="w-full px-5 py-6 flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-destructive text-center">{error || "Company not found"}</p>
        <div className="flex gap-2 justify-center">
          {!isAccessDenied && (
            <Button onClick={() => refetch()} variant="outline">
              Retry
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to={ROUTES.COMPANIES}>Back to Companies</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-5 py-6 flex flex-col justify-center items-start gap-4">
      {/* Back Link */}
      <Link
        to={ROUTES.COMPANIES}
        className="inline-flex items-center gap-2.5 text-primary hover:text-primary/80"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm font-medium leading-6">Back to Companies</span>
      </Link>

      {/* Header */}
      <div className="w-full flex justify-between items-start">
        <h1 className="text-slate-900 dark:text-foreground text-3xl font-semibold leading-9">
          {company.name}
        </h1>
        {activeTab === "projects" ? (
          <Button
            onClick={() => setIsCreateProjectModalOpen(true)}
            className="bg-slate-900 dark:bg-foreground text-white dark:text-background"
          >
            <Plus className="h-4 w-4" />
            Add Project
          </Button>
        ) : (
          <Button
            onClick={() => {
              // TODO: Implement edit functionality
              console.log("Edit company");
            }}
            className="bg-slate-900 dark:bg-foreground text-white dark:text-background"
          >
            <Pencil className="h-4 w-4" />
            Edit Company
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="p-[5px] bg-slate-100 dark:bg-slate-800 rounded-md inline-flex justify-start items-start">
        <div
          onClick={() => setActiveTab("overview")}
          data-state={activeTab === "overview" ? "selected" : "unselected"}
          className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer ${
            activeTab === "overview" ? "bg-white dark:bg-slate-700" : ""
          }`}
        >
          <div
            className={`text-sm font-medium leading-5 ${
              activeTab === "overview"
                ? "text-slate-900 dark:text-foreground"
                : "text-slate-700 dark:text-muted-foreground"
            }`}
          >
            Overview
          </div>
        </div>
        <div
          onClick={() => setActiveTab("projects")}
          data-state={activeTab === "projects" ? "selected" : "unselected"}
          className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer ${
            activeTab === "projects" ? "bg-white dark:bg-slate-700" : ""
          }`}
        >
          <div
            className={`text-sm font-medium leading-5 ${
              activeTab === "projects"
                ? "text-slate-900 dark:text-foreground"
                : "text-slate-700 dark:text-muted-foreground"
            }`}
          >
            Projects
          </div>
        </div>
        <div
          onClick={() => setActiveTab("agents")}
          data-state={activeTab === "agents" ? "selected" : "unselected"}
          className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer ${
            activeTab === "agents" ? "bg-white dark:bg-slate-700" : ""
          }`}
        >
          <div
            className={`text-sm font-medium leading-5 ${
              activeTab === "agents"
                ? "text-slate-900 dark:text-foreground"
                : "text-slate-700 dark:text-muted-foreground"
            }`}
          >
            Agents
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <>
          {/* Stat Cards */}
          <div className="w-full flex justify-start items-center gap-3">
            <StatCard
              icon={FolderKanban}
              label="Active Projects"
              value={company.activeProjects}
            />
            <StatCard
              icon={Users}
              label="Assigned Agents"
              value={company.assignedAgents}
            />
            <StatCard
              icon={BarChart3}
              label="Average Score"
              value={`${company.averageScore}%`}
              trend={
                <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-500" />
              }
            />
          </div>

          {/* Overview Section Title */}
          <div className="w-full flex flex-col justify-center items-start gap-1.5">
            <h2 className="text-foreground text-lg font-semibold leading-7">
              Overview
            </h2>
          </div>

          {/* Main Content Grid */}
          <div className="w-full flex justify-start items-start gap-5">
            {/* Left Column */}
            <div className="flex-1 flex flex-col justify-start items-start gap-5">
              {/* Company Info Card */}
              <Card className="w-full border-primary/30">
                <CardContent className="p-6 flex flex-col justify-start items-start gap-4">
                  <div className="w-full flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <Users className="h-6 w-6 text-primary" />
                      <h3 className="text-primary text-xl font-semibold leading-7">
                        Company Info
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-500" />
                      <div className="text-foreground text-sm font-normal leading-5">
                        {company.status}
                      </div>
                    </div>
                  </div>
                  <div className="w-full flex justify-start items-start gap-6">
                    <div className="flex-1 border-r border-primary/30 pr-6">
                      <div className="w-full">
                        <span className="text-foreground text-sm font-bold leading-5">
                          Address{" "}
                        </span>
                        <span className="text-foreground text-sm font-normal leading-5 whitespace-pre-line">
                          {company.address}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="w-full">
                        <span className="text-foreground text-sm font-bold leading-5">
                          Timezone
                          <br />
                        </span>
                        <span className="text-foreground text-sm font-normal leading-5">
                          {company.timezone}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key Contacts Card */}
              <Card className="w-full border-primary/30">
                <CardContent className="p-6 flex flex-col justify-start items-start gap-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-6 w-6 text-primary" />
                    <h3 className="text-primary text-xl font-semibold leading-7">
                      Key Contacts
                    </h3>
                  </div>
                  <div className="w-full flex justify-start items-start gap-4">
                    {company.contacts.map((contact, index) => (
                      <div key={index} className="flex-1">
                        <div className="w-full">
                          <span className="text-foreground text-sm font-bold leading-5">
                            {contact.name}{" "}
                          </span>
                          <span className="text-foreground text-sm font-normal leading-5 whitespace-pre-line">
                            {contact.role}
                            {contact.phone && `\n${contact.phone}`}
                            {`\n${contact.email}`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column */}
            <div className="flex-1 flex flex-col justify-start items-start gap-5">
              {/* Activity Feed Card */}
              <Card className="w-full border-primary/30">
                <CardContent className="p-6 flex flex-col justify-start items-start gap-4">
                  <div className="w-full flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Clock className="h-6 w-6 text-primary" />
                      <h3 className="text-primary text-xl font-semibold leading-7">
                        Activity Feed / Log
                      </h3>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-primary text-primary hover:bg-primary/10 bg-background"
                    >
                      View full log
                    </Button>
                  </div>
                  <div className="w-full">
                    {company.activities.map((activity, index) => (
                      <div
                        key={index}
                        className="text-primary dark:text-primary text-base leading-7"
                      >
                        <span className="font-normal">{activity.date} </span>
                        <span className="font-bold">
                          {activity.description}
                        </span>
                        {index < company.activities.length - 1 && <br />}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Projects Card */}
              <Card className="w-full border-primary/30">
                <CardContent className="p-6 flex flex-col justify-start items-start gap-4">
                  <div className="w-full flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <FolderKanban className="h-6 w-6 text-primary" />
                      <h3 className="text-primary text-xl font-semibold leading-7">
                        Recent Projects
                      </h3>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-primary text-primary hover:bg-primary/10 bg-background"
                    >
                      See all projects
                    </Button>
                  </div>
                  <div className="w-full flex justify-start items-start">
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent border-b border-border">
                          <TableHead className="h-12 p-3">
                            <div className="text-muted-foreground text-sm font-bold leading-5">
                              Project Name
                            </div>
                          </TableHead>
                          <TableHead className="h-12 p-3">
                            <div className="text-muted-foreground text-sm font-bold leading-5">
                              Status
                            </div>
                          </TableHead>
                          <TableHead className="h-12 p-3">
                            <div className="text-muted-foreground text-sm font-bold leading-5">
                              Progress
                            </div>
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {company.recentProjects.map((project, index) => (
                          <TableRow
                            key={index}
                            className="hover:bg-transparent border-b border-border"
                          >
                            <TableCell className="p-3">
                              <div className="text-foreground text-sm font-normal leading-5">
                                {project.name}
                              </div>
                            </TableCell>
                            <TableCell className="px-3 py-2.5">
                              <StatusBadge status={project.status} />
                            </TableCell>
                            <TableCell className="p-3">
                              <ProgressBar progress={project.progress} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}

      {activeTab === "projects" && <ProjectsTab companyId={id} />}

      {activeTab === "agents" && <AgentsTab companyId={id} />}

      {/* Create Project Modal */}
      <CreateProjectModal
        open={isCreateProjectModalOpen}
        onOpenChange={setIsCreateProjectModalOpen}
        companyId={id}
        onSuccess={() => {
          // TODO: Refresh projects list
          console.log("Project created successfully");
        }}
      />
    </div>
  );
}
