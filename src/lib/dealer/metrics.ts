export function averageStandingDays(publishedAt: Array<string | null>): number {
  const now = Date.now();
  const days = publishedAt
    .filter((value): value is string => Boolean(value))
    .map((value) => (now - new Date(value).getTime()) / 86400000);
  if (days.length === 0) return 0;
  return Math.round(days.reduce((sum, value) => sum + value, 0) / days.length);
}

export function minutesSince(iso: string): number {
  return Math.round((Date.now() - new Date(iso).getTime()) / 60000);
}

export function countCreatedToday(values: string[]): number {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return values.filter((value) => new Date(value).getTime() >= start.getTime()).length;
}
