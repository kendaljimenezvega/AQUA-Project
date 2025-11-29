import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ProfileOption } from '@/features/intro/types'

interface ProfileState {
  selectedProfile: ProfileOption | null
  setSelectedProfile: (profile: ProfileOption | null) => void
  clearProfile: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      selectedProfile: null,
      setSelectedProfile: (profile) => set({ selectedProfile: profile }),
      clearProfile: () => set({ selectedProfile: null }),
    }),
    {
      name: 'aqua-profile-storage',
    }
  )
)

