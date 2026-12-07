import moment from 'moment/min/moment-with-locales';

export function timeAgo(date: string, now: Date = new Date()): string {
  return moment(date).from(now);
}
