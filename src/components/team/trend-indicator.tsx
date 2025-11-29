import { TrendingUp, TrendingDown, ArrowRight } from "lucide-react"

interface TrendIndicatorProps {
  trend: "up" | "down" | "neutral"
}

export function TrendIndicator({ trend }: TrendIndicatorProps) {
  if (trend === "up") {
    return <TrendingUp className="h-5 w-5 text-emerald-500 inline-block" />
  }

  if (trend === "down") {
    return <TrendingDown className="h-5 w-5 text-red-500 inline-block" />
  }

  return <ArrowRight className="h-5 w-5 text-gray-400 inline-block" />
}
