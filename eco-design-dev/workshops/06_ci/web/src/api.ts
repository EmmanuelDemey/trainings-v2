export type TrailSummary = {
  id: number;
  name: string;
  region: string;
  difficulty: string;
  length_km: number;
  elevation_m: number;
  duration_min: number;
  photo: string;
  lat: number;
  lon: number;
  rating: number | null;
  reviews: number;
};

export type TrailPage = { items: TrailSummary[]; total: number };

export type TrailSearch = {
  q?: string;
  region?: string;
  difficulty?: string;
  sort?: string;
  near?: { lat: number; lon: number };
  limit?: number;
  offset?: number;
};

export type Review = {
  id: number;
  trail_id: number;
  author: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type TrailDetail = TrailSummary & { description: string; video_id: string; reviewList: Review[] };

export type NewReview = { author: string; rating: number; comment: string };

export type TrailReview = NewReview & { trail_id: number };

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} on ${url}`);
  return (await response.json()) as T;
}

export function fetchTrails(search: TrailSearch = {}) {
  const params = new URLSearchParams();
  const { near, ...rest } = search;
  for (const [key, value] of Object.entries(rest)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  if (near) params.set('near', `${near.lat},${near.lon}`);
  return getJson<TrailPage>(`/api/trails?${params}`);
}

export function fetchRegions() {
  return getJson<string[]>('/api/regions');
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

export async function postReviews(reviews: TrailReview[]): Promise<Review[]> {
  const response = await fetch('/api/reviews/batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reviews),
  });
  if (!response.ok) throw new Error(`${response.status} on POST /api/reviews/batch`);
  return (await response.json()) as Review[];
}
