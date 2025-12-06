import { useState } from "react";
import { useProjects } from "../hooks/useProjects";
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
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Plus } from "lucide-react";
import { deleteProject } from "@/api/projects";
import { DeleteConfirmationDialog } from "@/components/common/DeleteConfirmationDialog";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { CreateProjectModal } from "./CreateProjectModal";
import { EditProjectModal } from "./EditProjectModal";
import { canManageEntities } from "@/lib/access-control";
import type { Project } from "@/types";

export function ProjectList() {
  const { projects, loading, error, refetch } = useProjects();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canManage = canManageEntities();

  const handleDelete = async () => {
    if (!selectedProject) return;

    setDeleting(true);
    try {
      await deleteProject(selectedProject.id);
      showSuccessToast("Project deleted successfully");
      await refetch();
      setDeleteDialogOpen(false);
      setSelectedProject(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete project";
      showErrorToast(errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (project: Project) => {
    setSelectedProject(project);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (project: Project) => {
    setSelectedProject(project);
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
          title="Projects"
          description="Manage projects in the system"
        />
        {canManage && (
          <Button onClick={() => setCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Project
          </Button>
        )}
      </div>
      {projects.length === 0 ? (
        <EmptyState title="No projects found" />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  {canManage && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>{project.id}</TableCell>
                    <TableCell className="font-medium">
                      {project.name}
                    </TableCell>
                    {canManage && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(project)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(project)}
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
          <CreateProjectModal
            open={createModalOpen}
            onOpenChange={setCreateModalOpen}
            onSuccess={async () => {
              // Modal closes itself, just refetch the data
              await refetch();
            }}
          />

          {selectedProject && (
            <>
              <EditProjectModal
                open={editModalOpen}
                onOpenChange={setEditModalOpen}
                project={selectedProject}
                onSuccess={async () => {
                  // Modal closes itself, clear selection and refetch
                  setSelectedProject(null);
                  await refetch();
                }}
              />
              <DeleteConfirmationDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDelete}
                entityName={selectedProject.name}
                entityType="project"
                loading={deleting}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
