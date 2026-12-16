/**
 * Centralized, timezone-safe date utilities for MyAgenda.
 *
 * ROOT CAUSE FIX:
 * Standard ISO strings (e.g. `d.toISOString().split('T')[0]`) convert local dates to UTC.
 * In timezones with a positive UTC offset (e.g. UTC+1 Paris), local midnight is 23:00 on the
 * previous day in UTC. This causes dates to shift by -1 day (e.g. Nov 22 -> Nov 21), which caused
 * Nov 23 to be highlighted when Nov 22 was selected.
 *
 * Similarly, `new Date("YYYY-MM-DD")` is parsed by ECMAScript as UTC midnight, which shifts back
 * by -1 day in negative UTC offset zones when `.getDate()` is called.
 *
 * All functions here operate strictly on local date parts (year, month, day) to ensure
 * consistency across all timezones.
 */

/**
 * Format a Date object into local YYYY-MM-DD string.
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse a local YYYY-MM-DD string into a local Date object.
 * Uses 12:00:00 (noon) local time to safely avoid any Daylight Saving Time (DST) edge shifts.
 */
export function parseLocalDate(dateStr: string): Date {
  if (!dateStr || !dateStr.includes('-')) {
    return new Date();
  }
  const parts = dateStr.split('-').map(Number);
  const year = parts[0];
  const month = parts[1] - 1;
  const day = parts[2];
  return new Date(year, month, day, 12, 0, 0);
}

/**
 * Return today's local date as a YYYY-MM-DD string.
 */
export function getTodayLocalDateString(): string {
  return formatLocalDate(new Date());
}

/**
 * Check if a YYYY-MM-DD string represents today in local time.
 */
export function isToday(dateStr: string): boolean {
  return dateStr === getTodayLocalDateString();
}

/**
 * Add or subtract days from a YYYY-MM-DD string, returning a new YYYY-MM-DD string.
 */
export function addDays(dateStr: string, days: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatLocalDate(d);
}

/**
 * Add or subtract months from a local Date object.
 */
export function addMonths(date: Date, months: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth() + months, 1, 12, 0, 0);
  return d;
}

/**
 * Return a complete Sunday-to-Saturday month grid for the month containing date.
 */
export function getCalendarMonthGrid(dateStr: string): Array<{
  iso: string;
  dayNum: number;
  isCurrentMonth: boolean;
  date: Date;
}> {
  const anchor = parseLocalDate(dateStr);
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const first = new Date(year, month, 1, 12, 0, 0);
  const gridStart = new Date(year, month, 1 - first.getDay(), 12, 0, 0);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingDays = first.getDay();
  const cellCount = leadingDays + daysInMonth > 35 ? 42 : 35;

  return Array.from({ length: cellCount }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return {
      iso: formatLocalDate(d),
      dayNum: d.getDate(),
      isCurrentMonth: d.getFullYear() === year && d.getMonth() === month,
      date: d,
    };
  });
}

/**
 * Format date for screen headings, e.g. "Wednesday, October 24" or "Sunday, Nov 22".
 */
export function formatDisplayDate(
  dateInput: string | Date,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }
): string {
  const dateObj = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  return dateObj.toLocaleDateString('en-US', options);
}

/**
 * Return dynamic greeting based on local hour:
 * - 05:00–11:59: Good morning
 * - 12:00–17:59: Good afternoon
 * - 18:00–04:59: Good evening
 */
export function getTimeOfDayGreeting(date: Date = new Date()): string {
  const hours = date.getHours();
  if (hours >= 5 && hours < 12) {
    return 'Good morning';
  }
  if (hours >= 12 && hours < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

/**
 * Return the 7 days of the week containing the given date (Monday to Sunday).
 */
export function getWeekDaysForDate(centerDateStr: string): Array<{
  iso: string;
  dayName: string;
  dayNum: number;
  date: Date;
}> {
  const center = parseLocalDate(centerDateStr);
  const dayOfWeek = center.getDay(); // 0 = Sun, 1 = Mon ...
  const distanceToMonday = (dayOfWeek + 6) % 7;

  const startOfWeek = new Date(center);
  startOfWeek.setDate(center.getDate() - distanceToMonday);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return {
      iso: formatLocalDate(d),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      date: d,
    };
  });
}

/**
 * Return the 7 days of the week Sunday to Saturday (matching calendar grid format).
 */
export function getCalendarWeekDays(centerDateStr: string): Array<{
  iso: string;
  dayName: string;
  dayNum: number;
  date: Date;
}> {
  const center = parseLocalDate(centerDateStr);
  const dayOfWeek = center.getDay(); // 0 = Sun

  const startOfWeek = new Date(center);
  startOfWeek.setDate(center.getDate() - dayOfWeek);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return {
      iso: formatLocalDate(d),
      dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      dayNum: d.getDate(),
      date: d,
    };
  });
}
