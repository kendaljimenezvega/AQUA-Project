import { ChevronLeft, ChevronRight } from "lucide-react"

export function Pagination() {
  return (
    <div className="flex items-center justify-center gap-2">
      <button className="flex items-center gap-1 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="w-4 h-4" />
        Previous
      </button>

      <button className="w-9 h-9 flex items-center justify-center text-sm text-muted-foreground hover:bg-accent rounded-lg transition-colors">
        1
      </button>
      <button className="w-9 h-9 flex items-center justify-center text-sm text-foreground bg-accent rounded-lg font-medium">
        2
      </button>
      <span className="w-9 h-9 flex items-center justify-center text-sm text-muted-foreground">...</span>

      <button className="flex items-center gap-1 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        Next
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
