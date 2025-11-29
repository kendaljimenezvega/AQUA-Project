import { cn } from "@/lib/utils"

interface ScoreBarProps {
  score: number
}

export function ScoreBar({ score }: ScoreBarProps) {
  const getBarColor = (score: number) => {
    if (score >= 90) return "bg-emerald-500"
    if (score >= 70) return "bg-amber-500"
    return "bg-red-500"
  }

  return (
    <div className="w-[140px] h-2.5 bg-gray-200 rounded-full overflow-hidden">
      <div className={cn("h-full rounded-full transition-all", getBarColor(score))} style={{ width: `${score}%` }} />
    </div>
  )
}
