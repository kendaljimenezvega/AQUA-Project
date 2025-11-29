import { TeamTable } from '@/components/team/team-table'
import { PageHeader } from '@/components/common/PageHeader'

export function TeamPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="View and manage team members and their performance"
      />
      <TeamTable />
    </div>
  )
}

