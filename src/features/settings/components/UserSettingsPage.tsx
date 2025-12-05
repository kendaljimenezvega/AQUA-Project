/**
 * User Settings Page (FR6)
 * Displays read-only user profile information
 */

import { useUserProfile } from '../hooks/useUserProfile'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { EmptyState } from '@/components/common/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

export function UserSettingsPage() {
  const { profile, loading, error, isAvailable } = useUserProfile()

  // Hide component if endpoint is not available (404/501)
  if (!isAvailable) {
    return null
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
      <div className="space-y-6">
        <PageHeader title="User Settings" description="View your profile information" />
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader title="User Settings" description="View your profile information" />
        <EmptyState
          title="Profile not available"
          description="Unable to load your profile information at this time."
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="User Settings" description="View your profile information" />

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableBody>
              <TableRow>
                <TableHead className="w-[200px]">User ID</TableHead>
                <TableCell className="font-medium">{profile.id}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead>First Name</TableHead>
                <TableCell className="font-medium">{profile.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead>Last Name</TableHead>
                <TableCell className="font-medium">{profile.lastName}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableCell className="font-medium">{profile.role.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead>Role ID</TableHead>
                <TableCell>{profile.role.id}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead>Permissions</TableHead>
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    {profile.role.permissions.length > 0 ? (
                      profile.role.permissions.map((permission, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {permission}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">No permissions assigned</span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

