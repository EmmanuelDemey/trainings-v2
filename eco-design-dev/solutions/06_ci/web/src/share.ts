export type Shareable = { name: string; description: string };

function truncate(text: string, length: number) {
  return text.length <= length ? text : `${text.slice(0, length - 1).trimEnd()}…`;
}

export function shareText(trail: Shareable): string {
  return `${trail.name} — ${truncate(trail.description, 140)}`;
}
