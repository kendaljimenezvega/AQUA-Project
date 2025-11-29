import { ChevronDown } from "lucide-react"

export function AnalyticsHeader() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#1e293b]">Analytics</h1>
      <div className="flex flex-wrap gap-4">
        <FilterDropdown label="Date" placeholder="MM-DD-YYYY" />
        <FilterDropdown label="Reviewer" placeholder="Select..." />
        <FilterDropdown label="Agent" placeholder="Select..." wide />
        <FilterDropdown label="AI Model" placeholder="Select..." />
      </div>
    </div>
  )
}

function FilterDropdown({
  label,
  placeholder,
  wide = false,
}: {
  label: string
  placeholder: string
  wide?: boolean
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-[#64748b]">{label}</label>
      <button
        className={`flex items-center justify-between gap-2 px-3 py-2 bg-background border border-[#e2e8f0] rounded-md text-sm text-[#64748b] hover:border-[#cbd5e1] transition-colors ${wide ? "min-w-[140px]" : "min-w-[120px]"}`}
      >
        <span>{placeholder}</span>
        <ChevronDown className="h-4 w-4" />
      </button>
    </div>
  )
}
