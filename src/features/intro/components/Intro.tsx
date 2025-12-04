import { useNavigate } from 'react-router-dom'
import { PROFILES } from '../constants/profiles'
import { ProfileCard } from './ProfileCard'
import type { ProfileOption } from '../types'
import { useProfileStore } from '@/store/profileStore'
import { ROUTES } from '@/constants/routes'
import { ThemeToggle } from '@/components/theme/ThemeToggle'

export function Intro() {
  const navigate = useNavigate()
  const setSelectedProfile = useProfileStore((state) => state.setSelectedProfile)

  const handleProfileSelect = (profile: ProfileOption) => {
    setSelectedProfile(profile)
    // Navigate to role-specific default entry point as per PRD FR1
    navigate(profile.defaultRoute)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      <div
        className="flex flex-col bg-card rounded-lg shadow-lg border-0 outline-none"
        style={{
          width: '1512px',
          maxWidth: '100%',
          height: '982px',
          paddingTop: '24px',
          paddingRight: '20px',
          paddingBottom: '24px',
          paddingLeft: '20px',
          gap: '16px',
        }}
      >
        {/* AQUA Branding Section */}
        <div className="space-y-3 text-center">
          <h1 className="text-6xl font-bold text-foreground">AQUA</h1>
          <p className="text-base text-foreground">
            Audit, Quality, User & Analytics
          </p>
          <p className="text-xl font-medium text-foreground">
            The intelligent platform for performance and compliance
          </p>
        </div>

        {/* Instruction Text */}
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-foreground">
            Select your profile
          </h2>
        </div>

        {/* Profile Cards Grid - 3 columns, 2 rows */}
        <div className="grid grid-cols-3 gap-x-4 gap-y-6 flex-1 items-start content-start">
          {PROFILES.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              onClick={handleProfileSelect}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

