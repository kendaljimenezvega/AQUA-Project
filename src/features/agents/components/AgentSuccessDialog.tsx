import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/types";

interface AgentSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agent: Agent | null;
}

function getInitials(firstname: string, lastname: string): string {
  const first = firstname?.charAt(0)?.toUpperCase() || "";
  const last = lastname?.charAt(0)?.toUpperCase() || "";
  return first + last;
}

export function AgentSuccessDialog({
  open,
  onOpenChange,
  agent,
}: AgentSuccessDialogProps) {
  if (!agent) return null;

  const initials = getInitials(agent.firstname, agent.lastname);
  const fullName = `${agent.firstname} ${agent.lastname}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[512px] max-w-[512px] p-6 relative bg-background rounded-lg shadow-[0px_4px_6px_-2px_rgba(0,0,0,0.05)] shadow-lg outline outline-1 outline-offset-[-1px] outline-border [&>button]:hidden">
        {/* Custom close button matching design */}
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 w-4 h-4 opacity-70 hover:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-sm"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col justify-start items-start gap-4 overflow-hidden">
          {/* Title */}
          <div className="self-stretch flex flex-col justify-center items-start gap-1.5">
            <div className="self-stretch justify-start text-foreground text-lg font-semibold font-['Inter'] leading-7">
              Agent successfully created
            </div>
          </div>

          {/* Agent Info */}
          <div className="self-stretch flex flex-col justify-center items-start gap-4">
            <div className="inline-flex justify-start items-start gap-2.5">
              {/* Avatar */}
              <div className="w-10 h-10 bg-blue-500 rounded-3xl flex justify-center items-center">
                <span className="text-white text-lg font-bold font-['Inter'] leading-tight">
                  {initials}
                </span>
              </div>
              {/* Name and Role */}
              <div className="inline-flex flex-col justify-center items-start">
                <div className="justify-start text-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
                  {fullName}
                </div>
                <div className="justify-start text-foreground text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                  {agent.role}
                </div>
              </div>
            </div>
          </div>

          {/* Close Button */}
          <div className="self-stretch inline-flex justify-end items-center gap-2">
            <Button
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-800"
            >
              <span className="text-sm font-medium font-['Inter'] leading-6">
                Close
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

