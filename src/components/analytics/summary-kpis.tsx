import { Users } from "lucide-react"

export function SummaryKPIs() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-[#0d9488]">
        <Users className="h-4 w-4" />
        <span className="text-sm font-semibold tracking-wide">SUMMARY KPIs</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4">
          <KPICard label="QA Score" value="91%" change="+3%" positive />
          <KPICard label="Resolution" value="92%" change="+1%" positive />
          <KPICard label="AHT" value="214s" change="(-15s)" neutral />
          <KPICard label="Overrides" value="27" suffix="Total" />
          <KPICard label="Confidence" value="0.83" change="+1%" positive />
          <KPICard label="Sentiment" value="67%" suffix="Positive" />
        </div>

        <div className="bg-background border border-[#e2e8f0] rounded-lg p-4">
          <h3 className="font-semibold text-[#1e293b] mb-3">Insights & Highlights</h3>
          <ul className="space-y-2 text-sm text-[#475569]">
            <li className="flex items-start gap-2">
              <span className="text-[#64748b]">•</span>
              <span>Overall performance steady across Feb.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#64748b]">•</span>
              <span>"Closing" remains weakest category.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#64748b]">•</span>
              <span>
                AI Alignment: 89% <span className="text-[#22c55e]">▲ +4%</span> vs January
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function KPICard({
  label,
  value,
  change,
  suffix,
  positive,
  neutral,
}: {
  label: string
  value: string
  change?: string
  suffix?: string
  positive?: boolean
  neutral?: boolean
}) {
  return (
    <div className="bg-background border border-[#e2e8f0] rounded-lg p-4">
      <div className="flex items-baseline gap-2">
        <span className="text-sm text-[#64748b]">{label}</span>
        <span className="text-xl font-bold text-[#1e293b]">{value}</span>
        {change && (
          <span className={`text-sm ${positive ? "text-[#22c55e]" : neutral ? "text-[#64748b]" : "text-[#ef4444]"}`}>
            {positive && "▲ "}
            {change}
          </span>
        )}
        {suffix && <span className="text-sm text-[#64748b]">{suffix}</span>}
      </div>
    </div>
  )
}
