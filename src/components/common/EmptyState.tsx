import { Card, CardContent } from '@/components/ui/card'

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: React.ReactNode
  action?: React.ReactNode
}

export function EmptyState({
  title = 'No data available',
  description = 'There is no data to display at this time.',
  icon,
  action,
}: EmptyStateProps) {
  return (
    <Card data-testid="empty-state">
      <CardContent className="flex flex-col items-center justify-center py-12">
        {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
        <h3 data-testid="empty-state-title" className="text-lg font-semibold mb-2">{title}</h3>
        <p data-testid="empty-state-description" className="text-sm text-muted-foreground mb-4 text-center max-w-sm">
          {description}
        </p>
        {action && <div>{action}</div>}
      </CardContent>
    </Card>
  )
}

