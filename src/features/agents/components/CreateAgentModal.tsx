import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Search, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { createAgent } from "@/api/agents";
import { getCompanies } from "@/api/companies";
import { getProjects } from "@/api/projects";
import { TIMEZONES } from "@/constants/timezones";
import { AGENT_ROLES } from "@/constants/roles";
import { showErrorToast } from "@/lib/toast";
import { AgentSuccessDialog } from "./AgentSuccessDialog";
import type { Company, Project, Agent } from "@/types";

const agentFormSchema = z.object({
  firstname: z.string().min(1, "First name is required"),
  lastname: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  role: z.string().min(1, "Role is required"),
  timezone: z.string().min(1, "Timezone is required"),
  company: z.string().min(1, "Company is required"),
  projects: z.array(z.string()).min(1, "At least one project is required"),
});

type AgentFormValues = z.infer<typeof agentFormSchema>;

interface CreateAgentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateAgentModal({
  open,
  onOpenChange,
  onSuccess,
}: CreateAgentModalProps) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [companiesOpen, setCompaniesOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [createdAgent, setCreatedAgent] = useState<Agent | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<AgentFormValues>({
    resolver: zodResolver(agentFormSchema),
    defaultValues: {
      firstname: "",
      lastname: "",
      email: "",
      phone: "",
      role: "",
      timezone: "",
      company: "",
      projects: [],
    },
  });

  const selectedCompany = watch("company");
  const selectedProjects = watch("projects");

  useEffect(() => {
    if (open) {
      const fetchData = async () => {
        try {
          const [companiesData, projectsData] = await Promise.all([
            getCompanies(),
            getProjects(),
          ]);
          // Ensure we have arrays
          setCompanies(Array.isArray(companiesData) ? companiesData : []);
          setProjects(Array.isArray(projectsData) ? projectsData : []);
        } catch (error) {
          console.error("Failed to fetch companies or projects:", error);
          setCompanies([]);
          setProjects([]);
        }
      };
      fetchData();
    } else {
      // Reset success dialog state when create modal closes
      // But only if success dialog is not open (to avoid closing it prematurely)
      if (!successDialogOpen) {
        setCreatedAgent(null);
        setSuccessDialogOpen(false);
      }
    }
  }, [open, successDialogOpen]);

  const onSubmit = async (data: AgentFormValues) => {
    setLoading(true);
    try {
      // Find company name by ID - ensure companies is an array
      const company =
        Array.isArray(companies) && companies.length > 0
          ? companies.find((c) => c.id === data.company)
          : null;
      const companyName = company?.name || data.company;

      // Find project names by IDs - ensure projects is an array
      const projectNames =
        Array.isArray(projects) && projects.length > 0
          ? data.projects
              .map((projectId) => {
                const project = projects.find((p) => p.id === projectId);
                return project?.name || projectId;
              })
              .filter(Boolean)
          : data.projects;

      const newAgent = await createAgent({
        firstname: data.firstname,
        lastname: data.lastname,
        email: data.email,
        phone: data.phone,
        role: data.role,
        company: companyName,
        project: projectNames,
      });

      reset();
      // Store the created agent first
      setCreatedAgent(newAgent);
      // Close the create modal
      onOpenChange(false);
      // Use setTimeout to ensure state updates are processed and modal closes before opening success dialog
      setTimeout(() => {
        setSuccessDialogOpen(true);
        setLoading(false);
      }, 100);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create agent";
      showErrorToast(errorMessage);
      setLoading(false);
    }
  };

  const selectedCompanyName =
    Array.isArray(companies) && companies.length > 0
      ? companies.find((c) => c.id === selectedCompany)?.name
      : null;
  const selectedProjectNames =
    Array.isArray(projects) && projects.length > 0
      ? selectedProjects
          .map((id) => projects.find((p) => p.id === id)?.name)
          .filter(Boolean)
      : [];

  const handleSuccessDialogClose = (isOpen: boolean) => {
    setSuccessDialogOpen(isOpen);
    if (!isOpen) {
      // When success dialog closes, clear the agent data and trigger refetch
      setCreatedAgent(null);
      onSuccess?.();
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[512px] max-w-[512px] p-6 gap-4 rounded-lg">
          <DialogHeader>
            <DialogTitle>Create New Agent</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
              {/* First Name */}
              <div className="space-y-2">
                <Label htmlFor="firstname">First Name</Label>
                <Input
                  id="firstname"
                  {...register("firstname")}
                  placeholder="First Name"
                />
                {errors.firstname && (
                  <p className="text-sm text-destructive">
                    {errors.firstname.message}
                  </p>
                )}
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <Label htmlFor="lastname">Last Name</Label>
                <Input
                  id="lastname"
                  {...register("lastname")}
                  placeholder="Last Name"
                />
                {errors.lastname && (
                  <p className="text-sm text-destructive">
                    {errors.lastname.message}
                  </p>
                )}
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  value={watch("role")}
                  onValueChange={(value) => setValue("role", value)}
                >
                  <SelectTrigger id="role">
                    <SelectValue placeholder="Select Role..." />
                  </SelectTrigger>
                  <SelectContent>
                    {AGENT_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.role && (
                  <p className="text-sm text-destructive">
                    {errors.role.message}
                  </p>
                )}
              </div>

              {/* Timezone */}
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={watch("timezone")}
                  onValueChange={(value) => setValue("timezone", value)}
                >
                  <SelectTrigger id="timezone">
                    <SelectValue placeholder="Select..." />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.timezone && (
                  <p className="text-sm text-destructive">
                    {errors.timezone.message}
                  </p>
                )}
              </div>

              {/* Assigned Companies */}
              <div className="space-y-2">
                <Label htmlFor="company">Assigned Companies</Label>
                <Popover open={companiesOpen} onOpenChange={setCompaniesOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={companiesOpen}
                      className="w-full justify-between"
                      id="company"
                    >
                      <span className="truncate">
                        {selectedCompanyName || "Search companies..."}
                      </span>
                      <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search companies..." />
                      <CommandList>
                        <CommandEmpty>No companies found.</CommandEmpty>
                        <CommandGroup>
                          {Array.isArray(companies) &&
                            companies.map((company) => (
                              <CommandItem
                                key={company.id}
                                value={company.name}
                                onSelect={() => {
                                  setValue("company", company.id);
                                  setCompaniesOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedCompany === company.id
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {company.name}
                              </CommandItem>
                            ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {errors.company && (
                  <p className="text-sm text-destructive">
                    {errors.company.message}
                  </p>
                )}
              </div>

              {/* Assigned Projects */}
              <div className="space-y-2">
                <Label htmlFor="projects">Assigned Projects</Label>
                <Popover open={projectsOpen} onOpenChange={setProjectsOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={projectsOpen}
                      className="w-full justify-between"
                      id="projects"
                    >
                      <span className="truncate">
                        {selectedProjectNames.length > 0
                          ? `${selectedProjectNames.length} project${
                              selectedProjectNames.length > 1 ? "s" : ""
                            } selected`
                          : "Search projects..."}
                      </span>
                      <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search projects..." />
                      <CommandList>
                        <CommandEmpty>No projects found.</CommandEmpty>
                        <CommandGroup>
                          {Array.isArray(projects) &&
                            projects.map((project) => {
                              const isSelected = selectedProjects.includes(
                                project.id
                              );
                              return (
                                <CommandItem
                                  key={project.id}
                                  value={project.name}
                                  onSelect={() => {
                                    const newProjects = isSelected
                                      ? selectedProjects.filter(
                                          (id) => id !== project.id
                                        )
                                      : [...selectedProjects, project.id];
                                    setValue("projects", newProjects);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      isSelected ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {project.name}
                                </CommandItem>
                              );
                            })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {errors.projects && (
                  <p className="text-sm text-destructive">
                    {errors.projects.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="Email"
                />
                {errors.email && (
                  <p className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  {...register("phone")}
                  placeholder="Phone"
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Agent"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AgentSuccessDialog
        open={successDialogOpen}
        onOpenChange={handleSuccessDialogClose}
        agent={createdAgent}
      />
    </>
  );
}
