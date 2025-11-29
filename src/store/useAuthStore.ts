import { create } from 'zustand'
import type { Profile } from '@/types'

interface AuthState {
  profile: Profile | null
  isAuthenticated: boolean
  
  // Actions
  setProfile: (profile: Profile | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  isAuthenticated: false,
  
  setProfile: (profile) =>
    set({
      profile,
      isAuthenticated: !!profile,
    }),
  logout: () =>
    set({
      profile: null,
      isAuthenticated: false,
    }),
}))

