import type { ProfileOption } from '../types'
import { cn } from '@/lib/utils'

interface ProfileCardProps {
  profile: ProfileOption
  onClick: (profile: ProfileOption) => void
}

const colorClasses = {
  blue: 'bg-blue-500',
  yellow: 'bg-yellow-400',
  green: 'bg-green-500',
  red: 'bg-red-500',
  grey: 'bg-gray-500',
}

export function ProfileCard({ profile, onClick }: ProfileCardProps) {
  return (
    <button
      onClick={() => onClick(profile)}
      className={cn(
        'flex flex-col items-center justify-center gap-5 rounded-xl border-2 border-transparent bg-white p-8 shadow-sm transition-all hover:scale-105 hover:border-primary hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:scale-100'
      )}
    >
      <div
        className={cn(
          'flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold text-white shadow-md',
          colorClasses[profile.color]
        )}
      >
        {profile.initials}
      </div>
      <span className="text-center text-base font-medium text-foreground">
        {profile.label}
      </span>
    </button>
  )
}

