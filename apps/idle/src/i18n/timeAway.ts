export interface TimeUnits {
  days: (count: number) => string;
  hours: (count: number) => string;
  minutes: (count: number) => string;
}

export function timeAway(seconds: number, units: TimeUnits) {
  const minutes = Math.floor(seconds / 60);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  const parts = [
    days > 0 && units.days(days),
    hours > 0 && units.hours(hours),
    days === 0 && minutes % 60 > 0 && units.minutes(minutes % 60),
  ];
  return parts.filter(Boolean).join(" ");
}
