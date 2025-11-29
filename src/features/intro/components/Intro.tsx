import { useNavigate } from 'react-router-dom'
import { PROFILES } from '../constants/profiles'
import { ProfileCard } from './ProfileCard'
import type { ProfileOption } from '../types'
import { useProfileStore } from '@/store/profileStore'
import { ROUTES } from '@/constants/routes'

export function Intro() {
  const navigate = useNavigate()
  const setSelectedProfile = useProfileStore((state) => state.setSelectedProfile)

  const handleProfileSelect = (profile: ProfileOption) => {
    setSelectedProfile(profile)
    navigate(ROUTES.DASHBOARD)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div
        className="flex flex-col"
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
          <p className="text-xl font-medium text-muted-foreground">
            The intelligent platform for performance and compliance
          </p>
          <p className="text-base text-muted-foreground">
            Audit, Quality, User & Analytics
          </p>
        </div>

        {/* Instruction Text */}
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-foreground">
            Select your profile
          </h2>
        </div>

        {/* Profile Cards Grid - 2x3 layout */}
        <div className="grid grid-cols-3 gap-4 flex-1">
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

