/** Today's local date as YYYY-MM-DD. */
export function todayDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Monday is 1, Sunday is 7, as the timetable stores it. */
export function todayWeekday(now: Date = new Date()): number {
  return now.getDay() === 0 ? 7 : now.getDay();
}

export const weekdayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "09:05:00" becomes "9:05". */
export function clock(time: string | null): string | null {
  if (!time) return null;
  const [hours, minutes] = time.split(":");
  if (hours === undefined || minutes === undefined) return time;
  return `${Number(hours)}:${minutes}`;
}

export function timeRange(start: string | null, end: string | null): string | null {
  const from = clock(start);
  const to = clock(end);
  if (from && to) return `${from} – ${to}`;
  return from ?? to;
}

/** Indian digit grouping: 125000 becomes ₹1,25,000. */
export function rupees(amount: number): string {
  const whole = Math.round(amount);
  const digits = String(Math.abs(whole));
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${whole < 0 ? "-" : ""}₹${rest ? rest + "," : ""}${last3}`;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-04-09" becomes "9 Apr 2026". */
export function shortDate(date: string | null): string | null {
  if (!date) return null;
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return date;
  return `${day} ${months[month - 1]} ${year}`;
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
