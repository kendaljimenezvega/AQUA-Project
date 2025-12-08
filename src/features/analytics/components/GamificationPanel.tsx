/**
 * US30: Gamification (Light) Component
 *
 * Displays lightweight badges and streaks based on existing statistics aggregates.
 * This is a PROTOTYPE implementation - clearly labeled as such per PRD.
 */

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Flame,
  TrendingUp,
  Award,
  Star,
  Target,
  CheckCircle,
  Sparkles
} from "lucide-react";
import { generateGamificationData } from "@/lib/gamification-utils";
import type { StatisticsData } from "@/types/statistics";
import type { BadgeIcon } from "@/types/gamification";

interface GamificationPanelProps {
  statistics: StatisticsData;
}

/**
 * Icon mapping for badge types
 */
const iconMap: Record<BadgeIcon, React.ComponentType<{ className?: string }>> = {
  trophy: Trophy,
  flame: Flame,
  "trending-up": TrendingUp,
  award: Award,
  star: Star,
  target: Target,
  "check-circle": CheckCircle,
};

export function GamificationPanel({ statistics }: GamificationPanelProps) {
  // Generate gamification data from statistics
  const gamificationData = useMemo(
    () => generateGamificationData(statistics),
    [statistics]
  );

  // Check if there's content to display
  const hasContent = gamificationData.badges.length > 0 || gamificationData.streaks.length > 0;

  return (
    <Card
      data-testid="gamification-panel"
      className="border-primary/30 bg-primary/5"
      aria-label="Gamification panel"
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-lg font-semibold">
              Gamification
            </CardTitle>
            <Badge
              variant="outline"
              className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700"
            >
              Prototype
            </Badge>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          Lightweight badges and streaks based on your call quality metrics. This
          feature is a prototype and does not persist data or affect official reporting.
        </p>
      </CardHeader>
      {hasContent && (
        <CardContent className="space-y-4">
          {/* Streaks Section */}
          {gamificationData.streaks.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground">Current Streaks</h4>
              <div className="flex flex-wrap gap-2">
                {gamificationData.streaks.map((streak, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-2 bg-background border border-input rounded-lg"
                  >
                    <Flame className="h-4 w-4 text-orange-500" aria-hidden="true" />
                    <span className="text-sm text-foreground font-medium">
                      {streak.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Badges Section */}
          {gamificationData.badges.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground">Earned Badges</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {gamificationData.badges.map((badge) => {
                  const IconComponent = iconMap[badge.icon] || Trophy;
                  return (
                    <div
                      key={badge.id}
                      className="flex items-start gap-3 p-3 bg-background border border-input rounded-lg hover:border-primary/50 transition-colors"
                    >
                      <div className="flex-shrink-0">
                        <IconComponent className="h-5 w-5 text-primary" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className="text-sm font-semibold text-foreground">
                            {badge.title}
                          </h5>
                          {badge.value !== undefined && (
                            <Badge variant="outline" className="text-xs">
                              {badge.value}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {badge.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty State */}
          {gamificationData.badges.length === 0 && gamificationData.streaks.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                No badges or streaks yet. Keep improving your call quality metrics!
              </p>
            </div>
          )}
        </CardContent>
      )}
      {!hasContent && (
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">
              No badges or streaks yet. Keep improving your call quality metrics!
            </p>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
