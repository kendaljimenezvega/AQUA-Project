import { TrendingUp, TrendingDown, ArrowRight } from "lucide-react"

interface TrendIndicatorProps {
  trend: "up" | "down" | "neutral"
}

export function TrendIndicator({ trend }: TrendIndicatorProps) {
  if (trend === "up") {
    return <TrendingUp className="h-6 w-6 text-[#009951] dark:text-[#22c55e]" />
  }

  if (trend === "down") {
    return <TrendingDown className="h-6 w-6 text-[#EC221F] dark:text-[#ef4444]" />
  }

  return <ArrowRight className="h-6 w-6 text-muted-foreground" />
}
