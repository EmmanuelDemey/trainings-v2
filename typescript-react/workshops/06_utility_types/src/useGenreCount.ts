// How many books of each genre — a genre without books counts 0.
//
// TODO 6: type the result with the right DTO, and count the books.
import type { GenreCount } from './dto.ts';
import type { Book } from './model.ts';

export function useGenreCount(books: readonly Book[]): GenreCount {
  return {};
}
