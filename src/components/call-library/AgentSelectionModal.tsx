import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAgents } from "@/features/agents/hooks/useAgents";
import { User } from "lucide-react";

interface AgentSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAgentSelected: (agentId: string) => void;
}

export function AgentSelectionModal({
  open,
  onOpenChange,
  onAgentSelected,
}: AgentSelectionModalProps) {
  const { agents, loading, error } = useAgents();
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  // Filter to only show Customer Support Agents
  const csaAgents = agents.filter(
    (agent) => agent.role === "Customer Support Agent" || agent.role === "CSA"
  );

  const handleSelect = () => {
    if (selectedAgentId) {
      onAgentSelected(selectedAgentId);
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setSelectedAgentId(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Select Agent to Log In As</DialogTitle>
          <DialogDescription>
            Choose which Customer Support Agent you want to impersonate. You
            will see only their calls.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="md" />
            </div>
          ) : error ? (
            <div className="text-center py-8 text-destructive">
              <p>Failed to load agents</p>
              <p className="text-sm text-muted-foreground mt-2">{error}</p>
            </div>
          ) : csaAgents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No Customer Support Agents found</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {csaAgents.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                    selectedAgentId === agent.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-accent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">
                        {agent.firstname} {agent.lastname}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {agent.email}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {agent.company} • {agent.project.join(", ")}
                      </div>
                    </div>
                    {selectedAgentId === agent.id && (
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSelect} disabled={!selectedAgentId || loading}>
            Log In As Selected Agent
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
