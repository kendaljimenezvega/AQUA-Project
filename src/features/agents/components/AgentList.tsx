import { useState } from "react";
import { useAgents } from "../hooks/useAgents";
import { PageHeader } from "@/components/common/PageHeader";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Plus } from "lucide-react";
import { deleteAgent } from "@/api/agents";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { CreateAgentModal } from "./CreateAgentModal";
import { EditAgentModal } from "./EditAgentModal";
import { canManageEntities } from "@/lib/access-control";
import { handleApiError } from "@/api/client";
import axios from "axios";
import type { Agent } from "@/types";

export function AgentList() {
  const { agents, loading, error, refetch } = useAgents();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canManage = canManageEntities();

  const handleDelete = async () => {
    if (!selectedAgent) {
      console.error("No agent selected for deletion");
      return;
    }

    const agentId = selectedAgent.id;
    const agentName = `${selectedAgent.firstname} ${selectedAgent.lastname}`;

    console.log("Deleting agent:", { agentId, agentName });
    setDeleting(true);

    try {
      await deleteAgent(agentId);
      console.log("Agent deleted successfully:", agentId);
      showSuccessToast("Agent deleted successfully");

      // Close dialog and clear selection
      setDeleteDialogOpen(false);
      setSelectedAgent(null);

      // Refetch the agents list
      try {
        await refetch();
        console.log("Agents list refetched after deletion");
      } catch (refetchError) {
        console.error("Failed to refetch agents after deletion:", refetchError);
        // Still show success since deletion worked
        showErrorToast("Agent deleted but failed to refresh the list");
      }
    } catch (err) {
      console.error("Error deleting agent:", err);

      // Check for 409 conflict error
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const errorData = err.response.data as { error?: { message?: string } };
        const message =
          errorData?.error?.message ||
          "Cannot delete agent: agent has associated calls";
        showErrorToast(message);
        // Don't close dialog on conflict - let user see the error
      } else {
        const apiError = handleApiError(err);
        console.error("Delete agent API error:", apiError);
        showErrorToast(apiError.message || "Failed to delete agent");
        // Close dialog on other errors
        setDeleteDialogOpen(false);
        setSelectedAgent(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (agent: Agent) => {
    setSelectedAgent(agent);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (agent: Agent) => {
    setSelectedAgent(agent);
    setDeleteDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-destructive">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <PageHeader
          title="Agents"
          description="Manage customer support agents"
        />
        {canManage && (
          <Button onClick={() => setCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Agent
          </Button>
        )}
      </div>
      {agents.length === 0 ? (
        <EmptyState title="No agents found" />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Projects</TableHead>
                  {canManage && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {agents.map((agent) => (
                  <TableRow key={agent.id}>
                    <TableCell className="font-medium">
                      {agent.firstname} {agent.lastname}
                    </TableCell>
                    <TableCell>{agent.email}</TableCell>
                    <TableCell>{agent.phone}</TableCell>
                    <TableCell>{agent.company}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {agent.project.map((p, idx) => (
                          <Badge
                            key={idx}
                            variant="outline"
                            className="text-xs"
                          >
                            {p}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    {canManage && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(agent)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(agent)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {canManage && (
        <>
          <CreateAgentModal
            open={createModalOpen}
            onOpenChange={setCreateModalOpen}
            onSuccess={async () => {
              // Refetch agents list after successful creation
              try {
                await refetch();
              } catch (error) {
                console.error("Failed to refetch agents:", error);
                showErrorToast("Agent created but failed to refresh the list");
              }
            }}
          />

          {selectedAgent && (
            <>
              <EditAgentModal
                open={editModalOpen}
                onOpenChange={setEditModalOpen}
                agent={selectedAgent}
                onSuccess={async () => {
                  // Modal closes itself, clear selection and refetch
                  setSelectedAgent(null);
                  await refetch();
                }}
              />
              <DeleteConfirmationDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDelete}
                entityName={`${selectedAgent.firstname} ${selectedAgent.lastname}`}
                entityType="agent"
                loading={deleting}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
