export type TimeOfDay = 'day' | 'night';

export function getTimeOfDay(date: Date, dayStartHour = 6, dayEndHour = 18): TimeOfDay {
  const hour = date.getHours();
  return hour >= dayStartHour && hour < dayEndHour ? 'day' : 'night';
}
