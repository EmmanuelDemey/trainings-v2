import * as _ from 'lodash-es';

export type Shareable = { name: string; description: string };

export function shareText(trail: Shareable): string {
  return `${trail.name} — ${_.truncate(trail.description, { length: 140 })}`;
}
