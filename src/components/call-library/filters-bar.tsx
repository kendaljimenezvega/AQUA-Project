import { Search, ChevronDown } from "lucide-react"

export function FiltersBar() {
  return (
    <div className="flex items-center gap-3 mb-4">
      {/* Search Input - Using Lucide Search icon */}
      <div className="relative flex-1 max-w-md">
        <input
          type="text"
          placeholder="Search by ID, Agent, Keyword..."
          className="w-full pl-4 pr-10 py-2.5 border border-border rounded-lg bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      </div>

      {/* Date Filter - Using Lucide ChevronDown icon with 50% opacity */}
      <button className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-lg bg-background text-sm text-muted-foreground hover:bg-accent transition-colors min-w-[120px] justify-between">
        <span>Today</span>
        <ChevronDown className="w-4 h-4 opacity-50" />
      </button>

      {/* Flags Filter */}
      <button className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-lg bg-background text-sm text-muted-foreground hover:bg-accent transition-colors min-w-[120px] justify-between">
        <span>All Flags</span>
        <ChevronDown className="w-4 h-4 opacity-50" />
      </button>

      {/* Score Filter */}
      <button className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-lg bg-background text-sm text-muted-foreground hover:bg-accent transition-colors min-w-[120px] justify-between">
        <span>Score</span>
        <ChevronDown className="w-4 h-4 opacity-50" />
      </button>
    </div>
  )
}
