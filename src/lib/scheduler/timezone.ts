import { toZonedTime, fromZonedTime } from 'date-fns-tz';

const PACIFIC_TIMEZONE = 'America/Los_Angeles';
const ACTIVE_START_HOUR = 5;
const ACTIVE_END_HOUR = 22;

export function isWithinActiveHours(): boolean {
  const now = new Date();
  const pacificTime = toZonedTime(now, PACIFIC_TIMEZONE);
  const hour = pacificTime.getHours();

  return hour >= ACTIVE_START_HOUR && hour < ACTIVE_END_HOUR;
}

export function getNextActiveTime(): Date {
  const now = new Date();
  const pacificTime = toZonedTime(now, PACIFIC_TIMEZONE);
  const hour = pacificTime.getHours();

  if (hour < ACTIVE_START_HOUR) {
    pacificTime.setHours(ACTIVE_START_HOUR, 0, 0, 0);
  } else if (hour >= ACTIVE_END_HOUR) {
    pacificTime.setDate(pacificTime.getDate() + 1);
    pacificTime.setHours(ACTIVE_START_HOUR, 0, 0, 0);
  }

  return fromZonedTime(pacificTime, PACIFIC_TIMEZONE);
}

export function getPacificTimeString(): string {
  const now = new Date();
  const pacificTime = toZonedTime(now, PACIFIC_TIMEZONE);
  return pacificTime.toLocaleString('en-US', {
    timeZone: PACIFIC_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
