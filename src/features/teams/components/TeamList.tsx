import { useState } from 'react'
import { useTeams } from '../hooks/useTeams'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { EmptyState } from '@/components/common/EmptyState'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Edit, Trash2, Plus } from 'lucide-react'
import { deleteTeam } from '@/api/teams'
import { DeleteConfirmationDialog } from '@/components/common/DeleteConfirmationDialog'
import { showSuccessToast, showErrorToast } from '@/lib/toast'
import { CreateTeamModal } from './CreateTeamModal'
import { EditTeamModal } from './EditTeamModal'
import { canManageEntities } from '@/lib/access-control'
import type { Team } from '@/types'

export function TeamList() {
  const { teams, loading, error, refetch } = useTeams()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [deleting, setDeleting] = useState(false)

  const canManage = canManageEntities()

  const handleDelete = async () => {
    if (!selectedTeam) return

    setDeleting(true)
    try {
      await deleteTeam(selectedTeam.id)
      showSuccessToast('Team deleted successfully')
      await refetch()
      setDeleteDialogOpen(false)
      setSelectedTeam(null)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete team'
      showErrorToast(errorMessage)
    } finally {
      setDeleting(false)
    }
  }

  const handleEdit = (team: Team) => {
    setSelectedTeam(team)
    setEditModalOpen(true)
  }

  const handleDeleteClick = (team: Team) => {
    setSelectedTeam(team)
    setDeleteDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-destructive">{error}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <PageHeader
          title="Teams"
          description="Manage teams in the system"
        />
        {canManage && (
          <Button onClick={() => setCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Team
          </Button>
        )}
      </div>
      {teams.length === 0 ? (
        <EmptyState title="No teams found" />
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
                {teams.map((team) => (
                  <TableRow key={team.id}>
                    <TableCell>{team.id}</TableCell>
                    <TableCell className="font-medium">{team.name}</TableCell>
                    {canManage && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(team)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(team)}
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
          <CreateTeamModal
            open={createModalOpen}
            onOpenChange={setCreateModalOpen}
            onSuccess={async () => {
              setCreateModalOpen(false)
              await refetch()
              showSuccessToast('Team created successfully')
            }}
          />

          {selectedTeam && (
            <>
              <EditTeamModal
                open={editModalOpen}
                onOpenChange={setEditModalOpen}
                team={selectedTeam}
                onSuccess={async () => {
                  setEditModalOpen(false)
                  setSelectedTeam(null)
                  await refetch()
                }}
              />
              <DeleteConfirmationDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDelete}
                entityName={selectedTeam.name}
                entityType="team"
                loading={deleting}
              />
            </>
          )}
        </>
      )}
    </div>
  )
}

