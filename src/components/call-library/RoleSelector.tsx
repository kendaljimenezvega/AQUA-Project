import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useProfileStore } from "@/store/profileStore";
import { PROFILES } from "@/features/intro/constants/profiles";
import { Button } from "@/components/ui/button";
import { ChevronDown, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProfileOption } from "@/features/intro/types";
import { ROUTES } from "@/constants/routes";
import { AgentSelectionModal } from "./AgentSelectionModal";
import { getAgentById } from "@/api/agents";
import type { Agent } from "@/types";

const colorClasses = {
  blue: "bg-blue-500",
  yellow: "bg-yellow-400",
  green: "bg-green-500",
  red: "bg-red-500",
  grey: "bg-gray-500",
};

export function RoleSelector() {
  const { selectedProfile, setSelectedProfile, setSelectedAgentId, selectedAgentId } = useProfileStore();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showAgentModal, setShowAgentModal] = useState(false);
  const [pendingProfile, setPendingProfile] = useState<ProfileOption | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  // Fetch agent details when selectedAgentId changes (for CSA role)
  useEffect(() => {
    if (selectedProfile?.id === "csa" && selectedAgentId) {
      getAgentById(selectedAgentId)
        .then((agent) => setSelectedAgent(agent))
        .catch(() => setSelectedAgent(null));
    } else {
      setSelectedAgent(null);
    }
  }, [selectedProfile?.id, selectedAgentId]);

  const handleProfileSelect = (profile: ProfileOption) => {
    if (profile.disabled) {
      return;
    }

    // If selecting CSA role, show agent selection modal first
    if (profile.id === "csa") {
      // Always show agent selection modal when switching to CSA
      // This allows users to switch between agents
      setPendingProfile(profile);
      setShowAgentModal(true);
      setIsOpen(false);
    } else {
      // For other roles, clear agent selection and proceed normally
      setSelectedAgentId(null);
      setSelectedProfile(profile);
      setIsOpen(false);
      // Navigate to the new role's default entry point as per PRD FR1
      navigate(profile.defaultRoute);
    }
  };

  const handleAgentSelected = (agentId: string) => {
    if (pendingProfile) {
      setSelectedAgentId(agentId);
      setSelectedProfile(pendingProfile);
      setPendingProfile(null);
      // Navigate to the new role's default entry point as per PRD FR1
      navigate(pendingProfile.defaultRoute);
    }
  };

  const handleAgentModalClose = (open: boolean) => {
    if (!open) {
      setShowAgentModal(false);
      setPendingProfile(null);
    }
  };

  if (!selectedProfile) {
    return null;
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-2"
      >
        <div
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold",
            colorClasses[selectedProfile.color]
          )}
        >
          {selectedProfile.initials}
        </div>
        <div className="flex flex-col items-start hidden sm:flex">
          <span className="text-sm font-medium">
            {selectedProfile.label}
          </span>
          {selectedProfile.id === "csa" && selectedAgent && (
            <span className="text-xs text-muted-foreground">
              as {selectedAgent.firstname} {selectedAgent.lastname}
            </span>
          )}
        </div>
        <ChevronDown className="w-4 h-4" />
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-64 rounded-lg border bg-background shadow-lg z-20">
            <div className="p-2">
              <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase">
                Current Role
              </div>
              <div className="px-3 py-2 rounded-md bg-accent">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold",
                      colorClasses[selectedProfile.color]
                    )}
                  >
                    {selectedProfile.initials}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">
                      {selectedProfile.label}
                    </div>
                  </div>
                </div>
              </div>
              {/* Show agent info if CSA */}
              {selectedProfile.id === "csa" && selectedAgent && (
                <>
                  <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase mt-4">
                    Logged In As
                  </div>
                  <div className="px-3 py-2 rounded-md bg-accent/50 mb-2">
                    <div className="text-sm font-medium">
                      {selectedAgent.firstname} {selectedAgent.lastname}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {selectedAgent.email}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      setShowAgentModal(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-left hover:bg-accent text-sm text-primary"
                  >
                    <Settings className="w-4 h-4" />
                    Switch Agent
                  </button>
                  <div className="border-t my-2" />
                </>
              )}
              <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase mt-4">
                Switch Role
              </div>
              <div className="space-y-1">
                {PROFILES.filter((p) => p.id !== selectedProfile.id).map(
                  (profile) => {
                    const isDisabled = profile.disabled === true;
                    return (
                      <button
                        key={profile.id}
                        onClick={() =>
                          !isDisabled && handleProfileSelect(profile)
                        }
                        disabled={isDisabled}
                        aria-disabled={isDisabled}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-left",
                          isDisabled
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:bg-accent"
                        )}
                      >
                        <div
                          className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold",
                            colorClasses[profile.color]
                          )}
                        >
                          {profile.initials}
                        </div>
                        <span className="text-sm">{profile.label}</span>
                      </button>
                    );
                  }
                )}
              </div>
              <div className="border-t my-2" />
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate(ROUTES.PROFILE);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-left hover:bg-accent"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-muted">
                  <Settings className="w-4 h-4 text-foreground" />
                </div>
                <span className="text-sm">Settings</span>
              </button>
            </div>
          </div>
        </>
      )}

      <AgentSelectionModal
        open={showAgentModal}
        onOpenChange={handleAgentModalClose}
        onAgentSelected={handleAgentSelected}
      />
    </div>
  );
}
