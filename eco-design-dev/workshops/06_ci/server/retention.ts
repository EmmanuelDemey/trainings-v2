import type { Db } from './db.ts';

const DAY = 24 * 60 * 60 * 1000;

export function purgeAccessLogs(store: Db, now: number, retentionDays: number): number {
  const limit = new Date(now - retentionDays * DAY).toISOString();
  return Number(store.run('DELETE FROM access_logs WHERE created_at < ?', limit).changes);
}
