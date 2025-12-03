import { useCalls } from "../hooks/useCalls";
import { CallCard } from "./CallCard";
import { CallFilters } from "./CallFilters";
import { PageHeader } from "@/components/common/PageHeader";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { CallLibraryHeader } from "@/components/call-library";

export function CallList() {
  const { calls, loading, error } = useCalls();

  // Ensure calls is always an array
  const callsArray = Array.isArray(calls) ? calls : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CallLibraryHeader />
      <PageHeader
        title="Calls"
        description="View and manage call recordings and analysis"
      />
      <CallFilters />
      {callsArray.length === 0 ? (
        <EmptyState
          title="No calls found"
          description="No call recordings available at this time."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {callsArray.map((call) => (
            <CallCard
              key={call.id}
              call={call as unknown as import("@/types").Call}
            />
          ))}
        </div>
      )}
    </div>
  );
}
