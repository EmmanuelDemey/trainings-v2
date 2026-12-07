import { DatabaseSync } from 'node:sqlite';
import type { SQLInputValue } from 'node:sqlite';

export type RunResult = { lastInsertRowid: number | bigint; changes: number | bigint };

export type Db = {
  db: DatabaseSync;
  all<T>(sql: string, ...params: SQLInputValue[]): T[];
  get<T>(sql: string, ...params: SQLInputValue[]): T | undefined;
  run(sql: string, ...params: SQLInputValue[]): RunResult;
  queries(): number;
  resetQueries(): void;
};

export const SEED_NOW = Date.parse('2026-11-30T12:00:00Z');
const DAY = 24 * 60 * 60 * 1000;

export const PHOTOS = [
  'lake',
  'ridge',
  'gorge',
  'waterfall',
  'pass',
  'forest',
  'peak',
  'valley',
  'cliffs',
  'plateau',
  'meadows',
  'canyon',
];

const FEATURES = ['Lake', 'Ridge', 'Gorge', 'Waterfall', 'Pass', 'Forest', 'Peak', 'Valley', 'Cliffs', 'Plateau', 'Meadows', 'Canyon'];

const PLACES = [
  'Blanc',
  'Noir',
  'Vert',
  'of the Wolves',
  'of the Eagle',
  'of the Crests',
  'of the Sun',
  'of the Fairies',
  'of the Shepherd',
  'of the Cross',
  'of the Deer',
  'of the Mill',
  'Rouge',
  'of the Larches',
  'of the Chamois',
  'of the Hermit',
];

const KINDS = ['loop', 'trail', 'traverse', 'circuit', 'walk', 'path'];

const REGIONS = [
  { name: 'Alps', lat: 45.9, lon: 6.6 },
  { name: 'Pyrenees', lat: 42.8, lon: 0.3 },
  { name: 'Vosges', lat: 48.0, lon: 7.0 },
  { name: 'Jura', lat: 46.6, lon: 6.0 },
  { name: 'Massif Central', lat: 45.3, lon: 2.8 },
  { name: 'Brittany', lat: 48.2, lon: -3.5 },
  { name: 'Corsica', lat: 42.2, lon: 9.0 },
  { name: 'Provence', lat: 43.9, lon: 5.8 },
];

const DIFFICULTIES = ['easy', 'moderate', 'hard'];

const SENTENCES = [
  'The path leaves the car park through a beech wood and climbs gently along an old mule track.',
  'After the first hairpins, the view opens on the whole valley and the villages below.',
  'A spring by the chapel is the only reliable water point: fill your bottles there.',
  'The last section crosses a scree field, marked with yellow paint on the boulders.',
  'In early summer the meadows are covered with gentians, orchids and alpine asters.',
  'Shepherds bring their flocks up in July: keep dogs on a lead and close the gates behind you.',
  'The ridge is exposed to the wind; take a warm layer even on a sunny day.',
  'A wooden footbridge crosses the torrent, slippery after rain.',
  'From the summit cairn you can see three countries on a clear morning.',
  'The descent follows the same route until the junction, then a shaded forest track.',
  'Marmots whistle all along the upper slopes, and ibex are often seen near the pass.',
  'The refuge at the halfway point serves soup and blueberry tart from June to September.',
  'Snow can linger on the north-facing slope until late June: check the conditions before you go.',
  'The trail is well marked with red and white stripes, the sign of a long-distance path.',
  'Thunderstorms build quickly in the afternoon in August: start early.',
  'An old stone shelter offers some cover if the weather turns.',
  'The lake is cold all year round, but many walkers swim there in July.',
  'Children enjoy the first part; the steeper second part is better left to seasoned walkers.',
  'Parking is free but small: car-share or take the morning bus from the village.',
  'A short detour leads to a viewpoint over the gorge and its turquoise water.',
  'The limestone plateau is riddled with sinkholes: stay on the path in fog.',
  'Chestnut trees line the lower part of the route, beautiful in October.',
  'The waymarks were repainted last spring and the signposts give times, not distances.',
  'Bring a map: the phone signal disappears after the second bridge.',
];

const AUTHORS = ['Camille', 'Hugo', 'Léa', 'Lucas', 'Manon', 'Nathan', 'Chloé', 'Louis', 'Inès', 'Jules', 'Sarah', 'Tom', 'Emma', 'Noah', 'Jade', 'Paul', 'Alice', 'Arthur', 'Zoé', 'Gabriel'];

const COMMENTS = [
  'Beautiful hike, well marked all the way.',
  'Steeper than expected, but the view at the top is worth every step.',
  'We did it with two kids, aged 8 and 10: they loved the lake.',
  'Too crowded on a Sunday in August, go early or on a weekday.',
  'The last part is tricky in the wet, good shoes are a must.',
  'Lovely in autumn, the colours were amazing.',
  'Saw marmots and a golden eagle!',
  'The signposts are missing at the second junction, take a map.',
  'A classic. Did it for the third time this year.',
  'Easy and pleasant, perfect for a half day.',
  'Snow on the last 200 metres at the end of May.',
  'The refuge is closed on Mondays, bring your own lunch.',
  'Not a loop as described: we had to walk back on the road.',
  'Great sunrise from the ridge, worth the early start.',
  'Muddy after the storms, but still a great walk.',
];

const PATHS = ['/', '/api/trails', '/api/trails/12', '/about', '/near-me', '/api/regions', '/trails/42', '/assets/index.js'];
const AGENTS = ['Mozilla/5.0 (Android 14)', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1)', 'Mozilla/5.0 (Windows NT 10.0)', 'Mozilla/5.0 (Macintosh)'];

function prng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCHEMA = `
CREATE TABLE trails (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  length_km REAL NOT NULL,
  elevation_m INTEGER NOT NULL,
  duration_min INTEGER NOT NULL,
  description TEXT NOT NULL,
  photo TEXT NOT NULL,
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  video_id TEXT NOT NULL
);
CREATE TABLE reviews (
  id INTEGER PRIMARY KEY,
  trail_id INTEGER NOT NULL REFERENCES trails(id),
  author TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE access_logs (
  id INTEGER PRIMARY KEY,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  user_agent TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX reviews_by_trail ON reviews (trail_id, created_at);
CREATE INDEX access_logs_by_date ON access_logs (created_at);
`;

export type SeedOptions = { trails?: number; reviews?: number; logDays?: number; logsPerDay?: number };

function seed(db: DatabaseSync, options: Required<SeedOptions>) {
  const random = prng(20261130);
  const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
  const insertTrail = db.prepare(
    'INSERT INTO trails (id, name, region, difficulty, length_km, elevation_m, duration_min, description, photo, lat, lon, video_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const insertReview = db.prepare('INSERT INTO reviews (trail_id, author, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)');
  const insertLog = db.prepare('INSERT INTO access_logs (method, path, user_agent, created_at) VALUES (?, ?, ?, ?)');

  db.exec('BEGIN');
  for (let id = 1; id <= options.trails; id++) {
    const feature = Math.floor(random() * FEATURES.length);
    const region = pick(REGIONS);
    const difficulty = pick(DIFFICULTIES);
    const lengthKm = Math.round((3 + random() * 22) * 10) / 10;
    const elevationM = Math.round(100 + random() * 1400);
    const durationMin = Math.round(lengthKm * 15 + elevationM / 6);
    const description = Array.from({ length: 6 + Math.floor(random() * 4) }, () => pick(SENTENCES)).join(' ');
    insertTrail.run(
      id,
      `${FEATURES[feature]} ${pick(PLACES)} ${pick(KINDS)}`,
      region.name,
      difficulty,
      lengthKm,
      elevationM,
      durationMin,
      description,
      PHOTOS[feature],
      Math.round((region.lat + (random() - 0.5) * 0.8) * 10000) / 10000,
      Math.round((region.lon + (random() - 0.5) * 1.2) * 10000) / 10000,
      'aqz-KE-bpKQ',
    );
  }
  for (let i = 0; i < options.reviews; i++) {
    const rating = Math.min(5, 1 + Math.floor(random() * 3) + Math.floor(random() * 3));
    const createdAt = new Date(SEED_NOW - Math.floor(random() * 365 * DAY)).toISOString();
    insertReview.run(1 + Math.floor(random() * options.trails), pick(AUTHORS), rating, pick(COMMENTS), createdAt);
  }
  for (let day = options.logDays; day > 0; day--) {
    for (let i = 0; i < options.logsPerDay; i++) {
      const createdAt = new Date(SEED_NOW - day * DAY + Math.floor(random() * DAY)).toISOString();
      insertLog.run('GET', pick(PATHS), pick(AGENTS), createdAt);
    }
  }
  db.exec('COMMIT');
}

export function createDb(options: SeedOptions = {}): Db {
  const db = new DatabaseSync(':memory:');
  db.exec(SCHEMA);
  seed(db, { trails: 2000, reviews: 40000, logDays: 365, logsPerDay: 100, ...options });
  let count = 0;
  return {
    db,
    all<T>(sql: string, ...params: SQLInputValue[]) {
      count++;
      return db.prepare(sql).all(...params) as T[];
    },
    get<T>(sql: string, ...params: SQLInputValue[]) {
      count++;
      return db.prepare(sql).get(...params) as T | undefined;
    },
    run(sql: string, ...params: SQLInputValue[]) {
      count++;
      return db.prepare(sql).run(...params);
    },
    queries: () => count,
    resetQueries: () => {
      count = 0;
    },
  };
}
