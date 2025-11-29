import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Phone, AlertTriangle, TrendingUp } from 'lucide-react'

interface DashboardStatsProps {
  totalCalls: number
  flaggedCalls: number
  averageScore: number
}

export function DashboardStats({
  totalCalls,
  flaggedCalls,
  averageScore,
}: DashboardStatsProps) {
  const flaggedPercentage =
    totalCalls > 0 ? ((flaggedCalls / totalCalls) * 100).toFixed(1) : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
          <Phone className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalCalls}</div>
          <p className="text-xs text-muted-foreground">
            All processed calls
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Flagged Calls</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{flaggedCalls}</div>
          <p className="text-xs text-muted-foreground">
            {flaggedPercentage}% of total calls
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Score</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{averageScore.toFixed(1)}</div>
          <p className="text-xs text-muted-foreground">
            Average score across all calls
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

