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

