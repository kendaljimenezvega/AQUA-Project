import {
  ChevronsUpDown,
  Play,
  Check,
  Minus,
  AlertCircle,
  Copy,
  Pencil,
  Loader2,
  CheckCircle2,
  MinusCircle,
  AlertTriangle,
} from "lucide-react"

type FlagType = "Good" | "Warning" | "Critical"
type SentimentType = "Happy" | "Sad" | "Calm" | "Grateful" | "Upset"

interface CallRecord {
  id: string
  dateTime: string
  agent: string
  companyProject: string
  aiScore: number | null
  flag: FlagType | null
  sentiment: SentimentType | null
  finalScore: number | null
  status: "complete" | "processing"
  hasAlert?: boolean
  hasEdit?: boolean
  hasCopy?: boolean
}

const callsData: CallRecord[] = [
  {
    id: "01234",
    dateTime: "2025-09-12 10:34",
    agent: "David Kim",
    companyProject: "Acme Corp - Retention Q3",
    aiScore: 78,
    flag: "Good",
    sentiment: "Happy",
    finalScore: 78,
    status: "complete",
    hasAlert: true,
    hasCopy: true,
  },
  {
    id: "01235",
    dateTime: "2025-09-12 11:05",
    agent: "Aisha Mohamed",
    companyProject: "Softline Solutions - Sales Outreach",
    aiScore: null,
    flag: null,
    sentiment: null,
    finalScore: null,
    status: "processing",
  },
  {
    id: "01236",
    dateTime: "2025-09-11 16:47",
    agent: "Priya Sharma",
    companyProject: "Fintek Global - Support Desk",
    aiScore: 82,
    flag: "Critical",
    sentiment: "Sad",
    finalScore: 85,
    status: "complete",
    hasCopy: true,
  },
  {
    id: "01237",
    dateTime: "2025-09-11 09:22",
    agent: "Michael Johnson",
    companyProject: "HealthPlus Care - Claims Follow-up",
    aiScore: 70,
    flag: "Good",
    sentiment: "Calm",
    finalScore: 60,
    status: "complete",
    hasAlert: true,
  },
  {
    id: "01238",
    dateTime: "2025-09-10 14:15",
    agent: "Emma Schneider",
    companyProject: "BrightCom Retail - Holiday Campaign",
    aiScore: 78,
    flag: "Warning",
    sentiment: "Grateful",
    finalScore: 80,
    status: "complete",
    hasEdit: true,
  },
  {
    id: "01239",
    dateTime: "2025-09-10 08:40",
    agent: "Oleksandr Shevchenko",
    companyProject: "OrbitTel - Customer Retention",
    aiScore: 60,
    flag: "Critical",
    sentiment: "Upset",
    finalScore: 85,
    status: "complete",
    hasCopy: true,
  },
]

export function CallsTable() {
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-background mb-6">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Call ID</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Date / Time</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Agent</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">
              <button className="flex items-center gap-1 hover:text-foreground transition-colors">
                Company - Project
                <ChevronsUpDown className="w-4 h-4 opacity-50" />
              </button>
            </th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">AI Score</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Flag</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Sentiment</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Final Score</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {callsData.map((call) => (
            <tr key={call.id} className="border-b border-border last:border-b-0 hover:bg-accent/50 transition-colors">
              <td className="px-4 py-3 text-sm text-foreground">{call.id}</td>
              <td className="px-4 py-3 text-sm text-foreground">{call.dateTime}</td>
              <td className="px-4 py-3 text-sm text-foreground">{call.agent}</td>
              <td className="px-4 py-3 text-sm text-foreground">{call.companyProject}</td>
              <td className="px-4 py-3 text-sm text-foreground">{call.aiScore ?? "-"}</td>
              <td className="px-4 py-3">
                <FlagBadge flag={call.flag} />
              </td>
              <td className="px-4 py-3">
                <SentimentBadge sentiment={call.sentiment} />
              </td>
              <td className="px-4 py-3">
                <FinalScoreCell call={call} />
              </td>
              <td className="px-4 py-3">
                <button className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                  <Play className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function FlagBadge({ flag }: { flag: FlagType | null }) {
  if (!flag) return <span className="text-sm text-muted-foreground">-</span>

  const config = {
    Good: {
      bg: "bg-emerald-500",
      icon: <Check className="w-3 h-3 text-white" strokeWidth={3} />,
    },
    Warning: {
      bg: "bg-amber-400",
      icon: <WarningIcon className="w-3 h-3 text-white" />,
    },
    Critical: {
      bg: "bg-red-500",
      icon: <Minus className="w-3 h-3 text-white" strokeWidth={3} />,
    },
  }

  return (
    <div className="flex items-center gap-2">
      <div className={`w-5 h-5 rounded ${config[flag].bg} flex items-center justify-center`}>{config[flag].icon}</div>
      <span className="text-sm text-foreground">{flag}</span>
    </div>
  )
}

function SentimentBadge({ sentiment }: { sentiment: SentimentType | null }) {
  if (!sentiment) return <span className="text-sm text-muted-foreground">-</span>

  // Colors from Figma specs
  const sentimentConfig = {
    Grateful: { bg: "#2DD4BF", icon: "grateful" },
    Happy: { bg: "#10B981", icon: "happy" },
    Calm: { bg: "#A8A29E", icon: "calm" },
    Sad: { bg: "#EA580C", icon: "sad" },
    Upset: { bg: "#B91C1C", icon: "upset" },
  }

  return (
    <div className="flex items-center gap-2">
      <SentimentIcon type={sentiment} color={sentimentConfig[sentiment].bg} />
      <span className="text-sm text-foreground">{sentiment}</span>
    </div>
  )
}

function SentimentIcon({ type, color }: { type: SentimentType; color: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      {/* Circle background */}
      <circle cx="12" cy="12" r="10" fill={color} />
      {/* Eyes */}
      <circle cx="8" cy="10" r="1.5" fill="black" />
      <circle cx="16" cy="10" r="1.5" fill="black" />
      {/* Mouth based on sentiment */}
      {type === "Happy" && (
        <path
          d="M8 14C8 14 9.5 17 12 17C14.5 17 16 14 16 14"
          stroke="black"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {type === "Grateful" && (
        <path
          d="M8 14C8 14 9.5 17 12 17C14.5 17 16 14 16 14"
          stroke="black"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {type === "Calm" && (
        <line x1="8" y1="15" x2="16" y2="15" stroke="black" strokeWidth="1.5" strokeLinecap="round" />
      )}
      {type === "Sad" && (
        <path
          d="M8 16C8 16 9.5 13 12 13C14.5 13 16 16 16 16"
          stroke="black"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {type === "Upset" && (
        <>
          <path
            d="M8 16C8 16 9.5 13 12 13C14.5 13 16 16 16 16"
            stroke="black"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Angry eyebrows */}
          <line x1="6" y1="7" x2="10" y2="8" stroke="black" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="18" y1="7" x2="14" y2="8" stroke="black" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

function FinalScoreCell({ call }: { call: CallRecord }) {
  if (call.status === "processing") {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Processing</span>
      </div>
    )
  }

  if (call.finalScore === null) return <span className="text-sm text-muted-foreground">-</span>

  const getScoreStatus = (score: number) => {
    if (score >= 80) return <CheckCircle2 className="w-4 h-4 text-emerald-500" />
    if (score >= 65) return <MinusCircle className="w-4 h-4 text-red-500" />
    return <AlertTriangle className="w-4 h-4 text-amber-400" />
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-sm font-medium text-foreground">{call.finalScore}</span>
      {getScoreStatus(call.finalScore)}
      {call.hasAlert && <AlertCircle className="w-4 h-4 text-orange-500" />}
      {call.hasCopy && <Copy className="w-4 h-4 text-muted-foreground" />}
      {call.hasEdit && <Pencil className="w-4 h-4 text-muted-foreground" />}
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
