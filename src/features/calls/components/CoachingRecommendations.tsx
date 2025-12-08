/**
 * US23: Automated Coaching Recommendations Component
 *
 * Displays AI-powered coaching recommendations for individual calls.
 * This is a PROTOTYPE implementation - clearly labeled as such per PRD.
 */

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Lightbulb, AlertCircle, Info } from "lucide-react";
import { generateCoachingRecommendations } from "@/lib/coaching-recommendations";
import { redactPII } from "@/lib/pii-redaction";
import type { Call } from "@/types/call";

interface CoachingRecommendationsProps {
  call: Call;
}

/**
 * Priority color mapping
 */
const priorityColors = {
  high: "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700",
  medium: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700",
  low: "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700",
};

/**
 * Category icon mapping
 */
const categoryIcons = {
  Compliance: AlertCircle,
  "Customer Experience": Info,
  Process: Lightbulb,
  Communication: Info,
  Technical: Lightbulb,
};

export function CoachingRecommendations({ call }: CoachingRecommendationsProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Generate recommendations using the engine
  const recommendations = useMemo(
    () => generateCoachingRecommendations(call),
    [call]
  );

  // Don't render if no recommendations
  if (recommendations.length === 0) {
    return null;
  }

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <Card
      data-testid="coaching-recommendations"
      className="border-primary/30 bg-primary/5"
      aria-label="Automated coaching recommendations"
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-lg font-semibold">
              Automated Coaching Recommendations
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700"
          >
            Prototype
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          AI-powered suggestions based on call analysis. These recommendations are
          generated client-side and are not persisted.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.map((rec) => {
          const isExpanded = expandedIds.has(rec.id);
          const CategoryIcon = categoryIcons[rec.category] || Lightbulb;

          return (
            <Card
              key={rec.id}
              className={`border-l-4 ${
                rec.priority === "high"
                  ? "border-l-red-500"
                  : rec.priority === "medium"
                  ? "border-l-yellow-500"
                  : "border-l-blue-500"
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CategoryIcon
                        className="h-4 w-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <h4 className="font-semibold text-base">{rec.title}</h4>
                      <Badge
                        variant="outline"
                        className={priorityColors[rec.priority]}
                      >
                        {rec.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {rec.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground">{redactPII(rec.description)}</p>
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t space-y-2">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">
                            Evidence:
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {redactPII(rec.evidence)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">
                            Source Fields:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {rec.sourceFields.map((field, idx) => (
                              <Badge
                                key={idx}
                                variant="outline"
                                className="text-xs font-mono"
                              >
                                {field}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleExpand(rec.id)}
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? "Collapse" : "Expand"} recommendation details`}
                    className="shrink-0"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </CardContent>
    </Card>
  );
}

