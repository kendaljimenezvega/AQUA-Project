import type { ProfileOption } from '../types'
import { cn } from '@/lib/utils'

interface ProfileCardProps {
  profile: ProfileOption
  onClick: (profile: ProfileOption) => void
}

const iconStyles = {
  blue: 'bg-blue-500 text-white',
  yellow: 'bg-yellow-400 text-black',
  green: 'bg-green-500 text-white',
  red: 'bg-red-500 text-white',
  grey: 'bg-gray-500 text-white',
}

export function ProfileCard({ profile, onClick }: ProfileCardProps) {
  const isDisabled = profile.disabled === true

  return (
    <button
      onClick={() => !isDisabled && onClick(profile)}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      className={cn(
        'flex items-center gap-4 w-full h-24 rounded-xl bg-card border border-border px-6 transition-all',
        isDisabled
          ? 'opacity-50 cursor-not-allowed'
          : 'hover:shadow-md hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:scale-100'
      )}
    >
      <div
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-full text-base font-bold shrink-0',
          iconStyles[profile.color]
        )}
      >
        {profile.initials}
      </div>
      <span className="text-base font-medium text-foreground text-left">
        {profile.label}
      </span>
    </button>
  )
}

