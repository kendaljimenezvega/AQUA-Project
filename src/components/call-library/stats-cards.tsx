import { Phone, Check, Minus } from "lucide-react"

export function StatsCards() {
  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      {/* Total Calls Card */}
      <div className="bg-background border border-border rounded-xl p-5 flex items-center justify-center gap-3">
        <Phone className="w-5 h-5 text-muted-foreground" />
        <span className="text-muted-foreground text-sm">Total calls</span>
        <span className="text-3xl font-semibold text-foreground">120</span>
      </div>

      {/* Flags Card */}
      <div className="bg-background border border-border rounded-xl p-5 flex items-center justify-center gap-6">
        <span className="text-muted-foreground text-sm">Flags</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-emerald-500 flex items-center justify-center">
              <Check className="w-3 h-3 text-white" strokeWidth={3} />
            </div>
            <span className="text-2xl font-semibold text-foreground">84</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-amber-400 flex items-center justify-center">
              <WarningIcon className="w-3 h-3 text-white" />
            </div>
            <span className="text-2xl font-semibold text-foreground">24</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-red-500 flex items-center justify-center">
              <Minus className="w-3 h-3 text-white" strokeWidth={3} />
            </div>
            <span className="text-2xl font-semibold text-foreground">12</span>
          </div>
        </div>
      </div>

      {/* Average Score Card */}
      <div className="bg-background border border-border rounded-xl p-5 flex items-center justify-center gap-3 relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-teal-400" />
        <span className="text-muted-foreground text-sm">Average Score</span>
        <span className="text-3xl font-semibold text-foreground">78</span>
        <span className="text-xl text-muted-foreground">/100</span>
      </div>
    </div>
  )
}

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <rect x="11" y="6" width="2" height="8" rx="1" />
      <rect x="11" y="16" width="2" height="2" rx="1" />
    </svg>
  )
}
