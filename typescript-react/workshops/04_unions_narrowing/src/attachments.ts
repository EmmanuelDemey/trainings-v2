// What a post of the blog can carry: an image, a video, or a sound.

/**
 * TODO 1: one type for every attachment — every field optional, and `kind` any
 * string. `<AttachmentView attachment={{ kind: 'audio', altText: 'no' … }} />`
 * compiles. Split it into `Image`, `Video` and `Audio`, each with a literal
 * `kind` and the fields it needs — read tests/fixtures.ts — and make
 * `Attachment` their union.
 */
export interface Image {
  kind: 'image';
  url: string;
  altText: string;
  width: number;
  height: number;
}

export interface Gif {
  kind: 'gif';
  url: string;
  altText: string;
  width: number;
  height: number;
}

export interface Video {
  kind: 'video';
  url: string;
  thumbnailUrl: string;
  /** In seconds. */
  duration: number;
  autoplay: boolean;
}

export interface Audio {
  kind: 'audio';
  url: string;
  /** In seconds. */
  duration: number;
}

export type Attachment = Image | Video | Audio |Gif;

/** TODO 1: `'image' | 'video' | 'audio'` — derived from Attachment, never written by hand. */
export type AttachmentKind = Attachment['kind'];

/** TODO 2: stops the build when a case is forgotten: nothing but `never` gets here. */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}

/** TODO 3: true for what plays over time — a video or a sound. Make it a type guard. */
export function isPlayable(attachment: Attachment): attachment is Video | Audio {
  return 'duration' in attachment;
}

/** TODO 3: how long the playable attachments of a post last, in seconds. */
export function totalDuration(attachments: readonly Attachment[]): number {
  return attachments.filter(isPlayable).reduce((total, a) => total + a.duration,0)
}

/**
 * TODO 3: only the images, in order. One `filter`, no `is` written by hand —
 * and no return type either: let TypeScript infer `Image[]`.
 */
export function images(attachments: readonly Attachment[]) {
  return attachments.filter(a => a.kind === "image");
}

/** TODO 3: `3:07` — or `1:02:05` past an hour. */
export function formatDuration(seconds: number): string {
  return '';
}
