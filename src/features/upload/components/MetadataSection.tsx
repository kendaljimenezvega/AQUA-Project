import { Pencil } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MetadataValues } from "../types";
import type { Agent, Company, Project } from "@/types";
import { MAX_FILES } from "@/lib/validators";

interface MetadataSectionProps {
  applyMetadataToAll: boolean;
  onApplyMetadataToAllChange: (checked: boolean) => void;
  globalMetadata: MetadataValues;
  onGlobalMetadataChange: (metadata: MetadataValues) => void;
  agents: Agent[];
  companies: Company[];
  projects: Project[];
  loadingMetadata: boolean;
}

export function MetadataSection({
  applyMetadataToAll,
  onApplyMetadataToAllChange,
  globalMetadata,
  onGlobalMetadataChange,
  agents,
  companies,
  projects,
  loadingMetadata,
}: MetadataSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Switch
          checked={applyMetadataToAll}
          onCheckedChange={onApplyMetadataToAllChange}
          className="data-[state=checked]:bg-primary"
          aria-label="Apply Metadata to all files"
        />
        <div className="text-sm font-medium text-foreground">
          Apply Metadata to all files
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <div className="text-sm font-medium text-foreground">Company</div>
          <Select
            value={globalMetadata.companyId || ""}
            onValueChange={(value) =>
              onGlobalMetadataChange({
                ...globalMetadata,
                companyId: value,
              })
            }
            disabled={loadingMetadata}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Company..." />
            </SelectTrigger>
            <SelectContent>
              {companies.map((company) => (
                <SelectItem key={company.id} value={company.id}>
                  {company.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium text-foreground">Project</div>
          <Select
            value={globalMetadata.projectId || ""}
            onValueChange={(value) =>
              onGlobalMetadataChange({
                ...globalMetadata,
                projectId: value,
              })
            }
            disabled={loadingMetadata}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Project..." />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium text-foreground">Agent</div>
          <Select
            value={globalMetadata.agentId || ""}
            onValueChange={(value) =>
              onGlobalMetadataChange({
                ...globalMetadata,
                agentId: value,
              })
            }
            disabled={loadingMetadata}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Agent..." />
            </SelectTrigger>
            <SelectContent>
              {agents.map((agent) => (
                <SelectItem key={agent.id} value={agent.id}>
                  {agent.firstname} {agent.lastname}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <div className="text-sm font-bold text-foreground">
          Individual Metadata Overrides: (click
        </div>
        <Pencil className="w-4 h-4" />
        <div className="text-sm font-bold text-foreground">to edit per file)</div>
      </div>

      <div className="text-sm">
        <span className="font-bold text-foreground">Limits:</span>
        <span className="font-normal text-foreground">
          {" "}
          Max {MAX_FILES} files / 25 min per call. Unsupported formats (.zip,
          .ogg) blocked.
        </span>
      </div>
    </div>
  );
}

