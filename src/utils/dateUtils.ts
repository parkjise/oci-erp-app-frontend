import dayjs from "dayjs";

/**
 * Formats a date string or object into 'YYYY-MM-DD HH:mm' format.
 * Returns "-" if the input is invalid or empty.
 * @param date - Date string, Date object, or null/undefined
 * @returns Formatted date string or "-"
 */
export const formatDateTime = (date: string | Date | undefined | null): string => {
  if (!date) return "-";
  const d = dayjs(date);
  return d.isValid() ? d.format("YYYY-MM-DD HH:mm") : "-";
};

/**
 * Formats a date string or object into 'YYYY-MM-DD' format.
 * @param date 
 * @returns 
 */
export const formatDate = (date: string | Date | undefined | null): string => {
    if (!date) return "-";
    const d = dayjs(date);
    return d.isValid() ? d.format("YYYY-MM-DD") : "-";
};
