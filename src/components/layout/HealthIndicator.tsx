/**
 * Health Indicator Component
 * Displays the health status of the system by polling the /health endpoint
 * Implements FR2 requirement: Shell health status
 */

import { useEffect, useState } from 'react';
import { getHealth, type HealthResponse } from '@/api/health';
import { cn } from '@/lib/utils';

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

  const getTooltipText = () => {
    if (!health) return 'Health status unknown';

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
        return `Status: ${health.status}\nIssues: ${issues.join(', ')}\nVersion: ${health.version}`;
      }
    }

    return `Status: ${health.status}\nVersion: ${health.version}\nLast checked: ${new Date(health.timestamp).toLocaleTimeString()}`;
  };

  return (
    <div
      className="flex items-center gap-2"
      title={getTooltipText()}
      role="status"
      aria-live="polite"
      aria-label={`System health: ${getStatusLabel()}`}
    >
      <div className="flex items-center gap-1.5">
        <div
          className={cn(
            'w-2 h-2 rounded-full transition-colors',
            getStatusColor()
          )}
          aria-hidden="true"
        />
        <span className="text-xs text-muted-foreground hidden sm:inline">
          {getStatusLabel()}
        </span>
      </div>
    </div>
  );
}

