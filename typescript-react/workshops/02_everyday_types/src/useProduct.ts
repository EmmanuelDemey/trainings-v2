// The catalog, handed down by a context — and the hook that looks products up in it.
import { createContext, use } from 'react';
import type { Product } from './cart.ts';

export const CatalogContext = createContext<readonly Product[]>([]);

/** TODO 5: one id gives one product — or none. A list of ids gives the products found. */

export function useProduct(id: string): Product | undefined
export function useProduct(ids: readonly string[]): Product[]
export function useProduct(query: string | readonly string[]): Product | undefined | Product[] {
  const catalog = use(CatalogContext);

  if (Array.isArray(query)) {
    return catalog.filter(p => query.includes((id: string) => p.id === id))
  }

  return catalog.find(p => p.id === query);
}
