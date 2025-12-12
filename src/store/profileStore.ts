import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ProfileOption } from '@/features/intro/types'

interface ProfileState {
  selectedProfile: ProfileOption | null
  selectedAgentId: string | null // For CSA role - stores which agent to impersonate
  setSelectedProfile: (profile: ProfileOption | null) => void
  setSelectedAgentId: (agentId: string | null) => void
  clearProfile: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      selectedProfile: null,
      selectedAgentId: null,
      setSelectedProfile: (profile) => set({ selectedProfile: profile }),
      setSelectedAgentId: (agentId) => set({ selectedAgentId: agentId }),
      clearProfile: () => set({ selectedProfile: null, selectedAgentId: null }),
    }),
    {
      name: 'aqua-profile-storage',
    }
  )
)

