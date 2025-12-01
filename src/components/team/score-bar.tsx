interface ScoreBarProps {
  score: number
}

export function ScoreBar({ score }: ScoreBarProps) {
  const getBarColor = (score: number) => {
    if (score >= 90) return "bg-[#009951]"
    if (score >= 70) return "bg-[#FC8600]"
    return "bg-[#EC221F]"
  }

  const getBackgroundColor = (score: number) => {
    if (score === 100) return "bg-muted"
    return "bg-muted/50"
  }

  return (
    <div className={`flex-1 h-4 ${getBackgroundColor(score)} rounded-full overflow-hidden`}>
      <div
        className={`h-full ${getBarColor(score)} transition-all ${score === 100 ? 'rounded-full' : 'rounded-l-full'}`}
        style={{ width: `${score}%` }}
      />
    </div>
  )
}
