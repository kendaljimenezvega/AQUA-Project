/**
 * User-related types
 */

export interface User {
  id: string
  name: string
  lastName: string
  roleId: number
}

export interface Role {
  id: string
  name: string
  permissions: string[]
}

export interface Profile {
  id: string
  idUser: number
  user: User
  role: Role
}

/**
 * User Profile type for FR6 User Settings
 * Matches BFF /api/v1/profile response structure
 */
export interface UserProfile {
  id: string
  name: string
  lastName: string
  role: {
    id: string
    name: string
    permissions: string[]
  }
}

