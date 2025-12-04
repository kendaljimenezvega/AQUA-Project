/**
 * Profile selection types for intro screen
 */
export interface ProfileOption {
  id: string
  label: string
  initials: string
  color: 'blue' | 'yellow' | 'green' | 'red' | 'grey'
  defaultRoute: string
  disabled?: boolean
}

