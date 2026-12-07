import type { TrailDetail, TrailSummary } from '../../web/src/api.ts';

export const lakeTrail: TrailSummary = {
  id: 12,
  name: 'Lake of the Eagle loop',
  region: 'Alps',
  difficulty: 'moderate',
  length_km: 9.5,
  elevation_m: 640,
  duration_min: 250,
  description: 'The path leaves the car park through a beech wood.',
  photo: 'lake',
  lat: 45.9,
  lon: 6.6,
  video_id: 'aqz-KE-bpKQ',
  rating: 4.2,
  reviews: 2,
};

export const trails: TrailSummary[] = [
  lakeTrail,
  { ...lakeTrail, id: 13, name: 'Ridge of the Sun traverse', photo: 'ridge', rating: 3.8 },
  { ...lakeTrail, id: 14, name: 'Forest Vert walk', photo: 'forest', rating: 4.6 },
];

export const lakeTrailDetail: TrailDetail = {
  ...lakeTrail,
  reviewList: [
    { id: 1, trail_id: 12, author: 'Camille', rating: 5, comment: 'Saw marmots!', created_at: '2026-11-27T12:00:00Z' },
    { id: 2, trail_id: 12, author: 'Hugo', rating: 3, comment: 'Muddy after the storms.', created_at: '2026-10-01T12:00:00Z' },
  ],
};
