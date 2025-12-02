interface ScoreBarProps {
  score: number
}

export function ScoreBar({ score }: ScoreBarProps) {
  const getBarColor = (score: number) => {
    if (score >= 90) return "bg-[#009951]" // positive/green
    if (score >= 70) return "bg-[#FC8600]" // warning/orange
    return "bg-[#EC221F]" // negative/red
  }

  const getBackgroundColor = (score: number) => {
    if (score === 100) return "bg-slate-200" // Base-secondary-secondary
    return "bg-slate-100" // Primary-300 - light gray background
  }

  const getRoundedClasses = (score: number) => {
    if (score === 100) {
      return "rounded-full" // Fully rounded when 100%
    }
    return "rounded-l-full" // Only left side rounded
  }

  return (
    <div className="flex-1 h-4 relative max-w-[240px]">
      {/* Background - always full width (w-60 = 240px) */}
      <div className={`w-full h-4 absolute left-0 top-0 ${getBackgroundColor(score)} rounded-full`} />
      {/* Progress bar fill - width based on score percentage */}
      <div
        className={`h-4 absolute left-0 top-0 ${getBarColor(score)} ${getRoundedClasses(score)}`}
        style={{ width: `${score}%`, minWidth: score > 0 ? '4px' : '0px' }}
      />
    </div>
  )
}
