import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

interface EditAgentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamMember: TeamMemberDetail;
}

export function EditAgentModal({
  open,
  onOpenChange,
  teamMember,
}: EditAgentModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Agent</DialogTitle>
          <DialogDescription>
            Update agent information and settings.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" defaultValue={teamMember.name} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" defaultValue={teamMember.email} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" defaultValue={teamMember.phone} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" defaultValue={teamMember.location} />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={() => onOpenChange(false)}>Save Changes</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}




