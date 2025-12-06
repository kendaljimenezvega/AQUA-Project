import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { createProject } from "@/api/projects";
import type { ProjectStatus } from "@/types";
import { showSuccessToast, showErrorToast } from "@/lib/toast";

const projectFormSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  status: z.enum(["Active", "On hold", "Archived"]),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  assignedAgents: z.string().optional(),
});

type ProjectFormValues = z.infer<typeof projectFormSchema>;

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  companyId?: string;
}

export function CreateProjectModal({
  open,
  onOpenChange,
  onSuccess,
  companyId,
}: CreateProjectModalProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: "",
      status: "Active",
      startDate: "",
      endDate: "",
      assignedAgents: "",
    },
  });

  const selectedStatus = watch("status");

  const onSubmit = async (data: ProjectFormValues) => {
    setLoading(true);
    try {
      await createProject({
        name: data.name,
        status: data.status as ProjectStatus,
        startDate: data.startDate,
        endDate: data.endDate || undefined,
        assignedAgents: data.assignedAgents
          ? parseInt(data.assignedAgents, 10)
          : undefined,
        companyId: companyId,
      });

      reset();
      showSuccessToast("Project created successfully");
      // Close modal first, then trigger refetch
      onOpenChange(false);
      // Call onSuccess to trigger refetch in parent component
      onSuccess?.();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create project";
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Project</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="Enter project name"
              className={errors.name ? "border-destructive" : ""}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={selectedStatus}
              onValueChange={(value) =>
                setValue("status", value as ProjectStatus)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="On hold">On hold</SelectItem>
                <SelectItem value="Archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-sm text-destructive">
                {errors.status.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              {...register("startDate")}
              className={errors.startDate ? "border-destructive" : ""}
            />
            {errors.startDate && (
              <p className="text-sm text-destructive">
                {errors.startDate.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="endDate">End Date (Optional)</Label>
            <Input id="endDate" type="date" {...register("endDate")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignedAgents">Assigned Agents (Optional)</Label>
            <Input
              id="assignedAgents"
              type="number"
              min="0"
              {...register("assignedAgents")}
              placeholder="Enter number of agents"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
