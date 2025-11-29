/**
 * Date utility functions
 */

export function getDateRange(days: number): { from: Date; to: Date } {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - days)
  return { from, to }
}

export function formatDateRange(from: Date, to: Date): string {
  return `${from.toLocaleDateString()} - ${to.toLocaleDateString()}`
}

export function isDateInRange(date: Date, from: Date, to: Date): boolean {
  return date >= from && date <= to
}

