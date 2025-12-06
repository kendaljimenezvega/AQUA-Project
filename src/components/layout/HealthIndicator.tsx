/**
 * Health Indicator Component
 * Displays the health status of the system by polling the /health endpoint
 * Implements FR2 requirement: Shell health status
 */

import { useEffect, useState } from 'react';
import { getHealth, type HealthResponse } from '@/api/health';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const POLL_INTERVAL = 30000; // 30 seconds as per PRD recommendation

export function HealthIndicator() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    let isMounted = true;

    const checkHealth = async () => {
      try {
        const healthData = await getHealth();
        if (isMounted) {
          setHealth(healthData);
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Health check failed:', error);
        if (isMounted) {
          setHealth({
            status: 'down',
            timestamp: new Date().toISOString(),
            version: 'unknown',
          });
          setIsLoading(false);
        }
      }
    };

    // Initial check
    checkHealth();

    // Set up polling
    intervalId = setInterval(checkHealth, POLL_INTERVAL);

    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  const getStatusColor = () => {
    if (isLoading) return 'bg-muted-foreground';
    if (!health) return 'bg-muted-foreground';

    switch (health.status) {
      case 'ok':
        return 'bg-emerald-500';
      case 'degraded':
        return 'bg-yellow-500';
      case 'down':
        return 'bg-red-500';
      default:
        return 'bg-muted-foreground';
    }
  };

  const getStatusLabel = () => {
    if (isLoading) return 'Checking...';
    if (!health) return 'Unknown';

    switch (health.status) {
      case 'ok':
        return 'Healthy';
      case 'degraded':
        return 'Degraded';
      case 'down':
        return 'Down';
      default:
        return 'Unknown';
    }
  };

  const getTooltipContent = () => {
    if (isLoading) {
      return <div>Checking health status...</div>;
    }
    if (!health) {
      return <div>Health status unknown</div>;
    }

    const statusLabel = getStatusLabel();
    const deps = health.dependencies;

    if (deps) {
      const issues: string[] = [];
      if (deps.jsonServer !== 'ok') {
        issues.push(`JSON Server: ${deps.jsonServer}`);
      }
      if (deps.mockApi !== 'ok') {
        issues.push(`Mock API: ${deps.mockApi}`);
      }

      if (issues.length > 0) {
        return (
          <div className="space-y-1">
            <div className="font-semibold">{statusLabel}</div>
            <div className="text-xs">Issues: {issues.join(', ')}</div>
            <div className="text-xs">Version: {health.version}</div>
            <div className="text-xs">
              Last checked: {new Date(health.timestamp).toLocaleTimeString()}
            </div>
          </div>
        );
      }
    }

    return (
      <div className="space-y-1">
        <div className="font-semibold">{statusLabel}</div>
        <div className="text-xs">Version: {health.version}</div>
        <div className="text-xs">
          Last checked: {new Date(health.timestamp).toLocaleTimeString()}
        </div>
      </div>
    );
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-full p-1"
            role="status"
            aria-live="polite"
            aria-label={`System health: ${getStatusLabel()}`}
          >
            <div
              className={cn(
                'w-2 h-2 rounded-full transition-colors',
                getStatusColor()
              )}
              aria-hidden="true"
            />
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end">
          {getTooltipContent()}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

