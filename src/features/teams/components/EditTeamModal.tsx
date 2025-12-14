import { useState, useEffect } from "react";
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
import { updateTeam } from "@/api/teams";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import type { Team } from "@/types";

const teamFormSchema = z.object({
  name: z.string().min(1, "Team name is required"),
});

type TeamFormValues = z.infer<typeof teamFormSchema>;

interface EditTeamModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  team: Team | null;
  onSuccess?: () => void;
}

export function EditTeamModal({
  open,
  onOpenChange,
  team,
  onSuccess,
}: EditTeamModalProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TeamFormValues>({
    resolver: zodResolver(teamFormSchema),
    defaultValues: {
      name: "",
    },
  });

  // Reset form when team changes
  useEffect(() => {
    if (team) {
      reset({
        name: team.name,
      });
    }
  }, [team, reset]);

  const onSubmit = async (data: TeamFormValues) => {
    if (!team) return;

    setLoading(true);
    try {
      await updateTeam(team.id, {
        name: data.name,
      });

      reset();
      showSuccessToast("Team updated successfully");
      // Close modal first, then trigger refetch
      onOpenChange(false);
      // Call onSuccess to trigger refetch in parent component
      onSuccess?.();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update team";
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!team) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Team</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Team Name</Label>
              <Input id="name" {...register("name")} placeholder="Team Name" />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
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
              {loading ? "Updating..." : "Update Team"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}






