import type { ProfileOption } from '../types'

/**
 * Available profile options for selection
 */
export const PROFILES: ProfileOption[] = [
  {
    id: 'qc',
    label: 'Quality Control Auditor',
    initials: 'QC',
    color: 'blue',
  },
  {
    id: 'tl',
    label: 'Team Leader',
    initials: 'TL',
    color: 'yellow',
  },
  {
    id: 'sa',
    label: 'Supervisor Admin',
    initials: 'SA',
    color: 'green',
  },
  {
    id: 'dm',
    label: 'Director Manager',
    initials: 'DM',
    color: 'red',
  },
  {
    id: 'client',
    label: 'Client',
    initials: 'CL',
    color: 'grey',
  },
  {
    id: 'co',
    label: 'Call Center Operator',
    initials: 'CO',
    color: 'blue',
  },
  {
    id: 'csa',
    label: 'Customer Support Agent',
    initials: 'CSA',
    color: 'blue',
  },
]

