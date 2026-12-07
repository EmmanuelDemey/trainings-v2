// The state of a list of entities — any entity that carries a string `id`.
import { useState } from 'react';

export interface Entity {
  id: string;
}

/**
 * TODO 4: make it generic — `useCollection<User>()` stores users, and only an
 * entity with a string `id` can be stored.
 */
export function useCollection<T extends Entity>(initial: T[] = []) {
  const [items, setItems] = useState<T[]>(initial);

  /** Stores the entity, replacing the one with the same id. */
  function save(entity: T): void {}

  function findById(id: string): T | undefined {
    return undefined;
  }

  /** TODO 5: merges `changes` into the stored entity. The id cannot change. Throws when the id is unknown. */
  function update(id: string, changes: Partial<Omit<T, 'id'>>): void {
    fetch({ method: 'PATCH', body: changes})
  }

  return { items, save, findById, update };
}

type User = { firstName: string, id: string }
const repository = useCollection<User>([])
repository.update('1', { firstName: '2'})
