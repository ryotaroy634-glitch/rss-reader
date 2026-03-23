const PACIFIC_TIMEZONE = 'America/Los_Angeles';
const ACTIVE_START_HOUR = 5;
const ACTIVE_END_HOUR = 22;

function getPacificHour(): number {
  const now = new Date();
  const pacificStr = now.toLocaleString('en-US', {
    timeZone: PACIFIC_TIMEZONE,
    hour: 'numeric',
    hour12: false,
  });
  return parseInt(pacificStr, 10);
}

export function isWithinActiveHours(): boolean {
  const hour = getPacificHour();
  return hour >= ACTIVE_START_HOUR && hour < ACTIVE_END_HOUR;
}

export function getPacificTimeString(): string {
  const now = new Date();
  return now.toLocaleString('en-US', {
    timeZone: PACIFIC_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
