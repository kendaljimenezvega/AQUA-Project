import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ErrorDisplayProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * Standardized error display component for consistent error messaging
 * Use this component to display API errors and other error states
 */
export function ErrorDisplay({
  message = "An unexpected error occurred",
  onRetry,
  className,
}: ErrorDisplayProps) {
  return (
    <Card data-testid="error-display" className={className}>
      <CardContent className="flex flex-col items-center justify-center py-8">
        <AlertCircle
          className="h-12 w-12 text-destructive mb-4"
          aria-hidden="true"
        />
        <h3 className="text-lg font-semibold mb-2 text-foreground">Error</h3>
        <div
          data-testid="error-display-message"
          role="alert"
          aria-live="assertive"
          className="text-sm text-muted-foreground mb-4 text-center max-w-sm"
        >
          {message}
        </div>
        {onRetry && (
          <Button onClick={onRetry} variant="outline">
            Try again
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
