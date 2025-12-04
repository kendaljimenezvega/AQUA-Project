import type { ProfileOption } from '../types'

/**
 * Available profile options for selection
 * Matches PRD FR1 requirements: QC, CSA, Supervisor, Viewer, Tenant Admin
 */
export const PROFILES: ProfileOption[] = [
  {
    id: 'qc',
    label: 'Quality Control',
    initials: 'QC',
    color: 'blue',
    defaultRoute: '/calls',
  },
  {
    id: 'csa',
    label: 'Customer Support Agent',
    initials: 'CSA',
    color: 'blue',
    defaultRoute: '/calls',
  },
  {
    id: 'supervisor',
    label: 'Supervisor',
    initials: 'SU',
    color: 'green',
    defaultRoute: '/analytics',
  },
  {
    id: 'viewer',
    label: 'Viewer',
    initials: 'VW',
    color: 'grey',
    defaultRoute: '/analytics',
  },
  {
    id: 'tenant-admin',
    label: 'Tenant Admin',
    initials: 'TA',
    color: 'yellow',
    defaultRoute: '/agents',
  },
]

