export type TrailSummary = {
  id: number;
  name: string;
  region: string;
  difficulty: string;
  length_km: number;
  elevation_m: number;
  duration_min: number;
  description: string;
  photo: string;
  lat: number;
  lon: number;
  video_id: string;
  rating: number | null;
  reviews: number;
};

export type Review = {
  id: number;
  trail_id: number;
  author: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type TrailDetail = TrailSummary & { reviewList: Review[] };

export type NewReview = { author: string; rating: number; comment: string };

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} on ${url}`);
  return (await response.json()) as T;
}

export function fetchTrails() {
  return getJson<TrailSummary[]>('/api/trails');
}

export function fetchTrail(id: string | number) {
  return getJson<TrailDetail>(`/api/trails/${id}`);
}

export async function postReview(id: string | number, review: NewReview): Promise<Review> {
  const response = await fetch(`/api/trails/${id}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  if (!response.ok) throw new Error(`${response.status} on POST /api/trails/${id}/reviews`);
  return (await response.json()) as Review;
}
