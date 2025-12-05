import { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { getBrowserCompatibility, getCompatibilityErrorMessage } from '@/lib/browser-compatibility';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * BrowserCompatibilityWarning component
 * Displays a warning if the browser doesn't meet minimum requirements
 */
export function BrowserCompatibilityWarning() {
  const [isUnsupported, setIsUnsupported] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const compat = getBrowserCompatibility();
    if (!compat.required) {
      setIsUnsupported(true);
      setErrorMessage(getCompatibilityErrorMessage());
    }
  }, []);

  if (dismissed || !isUnsupported) {
    return null;
  }

  return (
    <Card
      className={cn(
        'fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-2xl mx-4',
        'border-destructive bg-destructive/10'
      )}
      role="alert"
      aria-live="assertive"
    >
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2 text-destructive">
              Browser Compatibility Warning
            </h3>
            <p className="text-sm text-foreground mb-4">{errorMessage}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss warning"
            className="flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

