// A book as the catalogue API sends it: JSON, so `unknown` until a schema checks it.
import { useEffect, useState } from 'react';
import { z } from 'zod';

/** TODO 1: 13 digits — and a brand, so that only this schema can make an Isbn. */
export const IsbnSchema = z.string().regex(/^\d{13}$/).brand<'Isbn'>();
export type Isbn = z.infer<typeof IsbnSchema>;

/**
 * TODO 1: every field of a book — read tests/fixtures.ts for one, and
 * tests/book.spec.ts for what each field accepts.
 */
export const BookSchema = z.object({
  id: z.int().positive(),
  isbn: IsbnSchema,
  price: z.number().nonnegative(),
  title: z.string().trim().min(1),
  authors: z.array(z.string()).min(1),
  publishedAd: z.iso.date().transform(d => new Date(d)),
  cover: z.url({ protocol: /^https$/ }).optional()
});

/** TODO 2: what the API sends — inferred from BookSchema, not written twice. */
export type BookJson = z.input<typeof BookSchema>;
/** TODO 2: what the app works with, once checked. */
export type Book = z.output<typeof BookSchema>;;

/** TODO 3: throws a ZodError when `input` is not a book. */
export function parseBook(input: unknown): Book {
  return BookSchema.parse(input);
}

export type BooksResult =
  | { ok: true; books: Book[] }
  | { ok: false; issues: { path: string; message: string }[] };

/** TODO 3: never throws — a list of books, or what is wrong with it. */
export function tryParseBooks(input: unknown): BooksResult {
  const result = z.array(BookSchema).safeParse(input);
  if (result.success) return { ok: true, books: result.data };
  return {
    ok: false,
    issues: result.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
  };
}


/**
 * TODO 3: the books at `url` — `undefined` while they load. For now, whatever
 * the API sends is handed to the component, unchecked.
 */
export function useBooks(url: string): BooksResult | undefined {
  const [result, setResult] = useState<BooksResult>();
  useEffect(() => {
    let ignore = false;
    fetch(url)
      .then((response) => response.json())
      .then((json) => {
        const parsedJson = tryParseBooks(json)
        if (!ignore) setResult(parsedJson);
      });
    return () => {
      ignore = true;
    };
  }, [url]);
  return result;
}
