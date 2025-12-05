export const parseLocalDate = (value?: string | null) => {
  if (!value) return null;
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (![year, month, day].every((part) => Number.isFinite(part))) {
    return null;
  }
  return new Date(year, month - 1, day);
};

export const formatLocalDateToISO = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatISODateForDisplay = (
  value?: string | null,
  fallback = "mm/dd/yyyy"
) => {
  const parsed = parseLocalDate(value);
  if (!parsed) {
    return fallback;
  }
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  const year = parsed.getFullYear();
  return `${month}/${day}/${year}`;
};

/**
 * Date utility functions
 */

export function getDateRange(days: number): { from: Date; to: Date } {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - days);
  return { from, to };
}

export function formatDateRange(from: Date, to: Date): string {
  return `${from.toLocaleDateString()} - ${to.toLocaleDateString()}`;
}

export function isDateInRange(date: Date, from: Date, to: Date): boolean {
  return date >= from && date <= to;
}

