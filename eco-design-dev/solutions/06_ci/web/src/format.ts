export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours ? `${hours} h ${String(rest).padStart(2, '0')}` : `${rest} min`;
}

export function stars(rating: number | null): string {
  if (rating == null) return 'No rating yet';
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}
