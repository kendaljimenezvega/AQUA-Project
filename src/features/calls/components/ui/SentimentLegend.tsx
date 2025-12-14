export function SentimentLegend({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  const colorMap: Record<string, string> = {
    "orange-500": "#EA580C",
    "red-600": "#B91C1C",
    "stone-400": "#A8A29E",
    "emerald-500": "#10B981",
    "teal-400": "#2DD4BF",
  };
  const actualColor = colorMap[color] || color;

  return (
    <div className="flex items-center gap-3">
      <div
        className="w-4 h-4 rounded-full border-4 bg-background"
        style={{ borderColor: actualColor }}
      ></div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}


