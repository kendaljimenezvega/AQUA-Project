import { useState } from "react";
import { TeamTable } from "@/components/team/team-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search } from "lucide-react";
import { CreateAgentModal } from "@/features/agents/components/CreateAgentModal";
import { useCompanies } from "@/features/companies/hooks/useCompanies";
import { useProjects } from "@/features/projects/hooks/useProjects";
import { canManageEntities } from "@/lib/access-control";

export function TeamPage() {
  const { companies } = useCompanies();
  const { projects } = useProjects();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("all");
  const [selectedProject, setSelectedProject] = useState("all");
  const [selectedScore, setSelectedScore] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const canManage = canManageEntities();

  return (
    <div className="flex flex-col items-start space-y-6 bg-background min-h-screen">
      {/* Header Section */}
      <div className="space-y-4 self-stretch">
        <div className="flex justify-between items-start self-stretch">
          <h1 className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
            Team
          </h1>
          {canManage && (
            <Button
              onClick={() => setModalOpen(true)}
              className="flex justify-center items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              <span className="text-sm font-medium font-['Inter'] leading-6">
                Add Agent
              </span>
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        <div className="w-full flex justify-start items-center gap-4">
          <div className="w-80 flex justify-between items-start">
            <div className="flex-1 relative">
              <Input
                type="text"
                placeholder="Search member..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md pr-10"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-900 dark:text-muted-foreground opacity-50" />
            </div>
          </div>

          <div className="flex justify-start items-center gap-2">
            <div className="text-slate-900 dark:text-foreground text-sm font-medium leading-5">
              Company
            </div>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
                <SelectValue placeholder="Select Company..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Companies</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.name}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-start items-center gap-2">
            <div className="text-slate-900 dark:text-foreground text-sm font-medium leading-5">
              Project
            </div>
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
                <SelectValue placeholder="Select Project..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.name}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-start items-center gap-2">
            <div className="text-slate-900 dark:text-foreground text-sm font-medium leading-5">
              Score
            </div>
            <Select value={selectedScore} onValueChange={setSelectedScore}>
              <SelectTrigger className="w-52 px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
                <SelectValue placeholder="Select Score..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High (90-100%)</SelectItem>
                <SelectItem value="medium">Medium (70-89%)</SelectItem>
                <SelectItem value="low">Low (0-69%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Agent Count */}
      <div className="self-stretch text-primary text-base font-normal font-['Inter'] leading-7">
        Showing agents
      </div>

      {/* Table */}
      <TeamTable
        searchQuery={searchQuery}
        selectedCompany={selectedCompany}
        selectedProject={selectedProject}
        selectedScore={selectedScore}
        refetchTrigger={refetchTrigger}
      />

      {/* Create Agent Modal */}
      {canManage && (
        <CreateAgentModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          onSuccess={async () => {
            setModalOpen(false);
            // Trigger refetch by incrementing the trigger
            setRefetchTrigger((prev) => prev + 1);
          }}
        />
      )}
    </div>
  );
}
