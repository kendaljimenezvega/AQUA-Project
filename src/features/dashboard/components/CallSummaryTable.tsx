import { Link } from 'react-router-dom'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate } from '@/lib/formatters'
import { ROUTES } from '@/constants/routes'
import type { CallSummary } from '@/types'

interface CallSummaryTableProps {
  summaries: CallSummary[]
}

export function CallSummaryTable({ summaries }: CallSummaryTableProps) {
  if (summaries.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            No call summaries available
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Calls</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Audio Name</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {summaries.map((summary) => (
              <TableRow key={summary.id}>
                <TableCell className="font-medium">
                  {summary.audioName}
                </TableCell>
                <TableCell>{summary.agentName}</TableCell>
                <TableCell>{summary.scoreCard}</TableCell>
                <TableCell>
                  <Badge variant={summary.Flagged ? 'destructive' : 'default'}>
                    {summary.Flagged ? 'Flagged' : 'OK'}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(summary.processDate)}</TableCell>
                <TableCell>
                  <Link
                    to={ROUTES.CALL_DETAIL(summary.id)}
                    className="text-primary hover:underline text-sm"
                  >
                    View Details
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

