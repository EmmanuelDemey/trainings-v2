// One todo of the list. Driven by tests/TodoItem.spec.tsx.
import type { ReactElement } from 'react';
import type { Todo } from './todo.ts';

export interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
}
let VARIANTS = ['primary', 'danger', 'ghost'];             // string[]

VARIANTS = ['toto']

let VARIANTS2 = ['primary', 'danger', 'ghost'] as const;    // readonly ['primary', 'danger', 'ghost']

VARIANTS2 = ['toto']


function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${value}`);
}

interface ProductCardProps { product: Product }

function ProductCard({ product }: ProductCardProps) {
  product.id = 'beer';     // ✘ Cannot assign to 'id' because it is a read-only property.
  return <p>{product.name} {product.discount?.toFixed(2)}</p>;   // optional chaining: undefined if absent
}

/**
 * A `<li>` holding a checkbox labelled with the title — checked when the todo
 * is done. Clicking it calls `onToggle` with the id of the todo.
 */
export function TodoItem({ todo, onToggle }: Readonly<TodoItemProps>): ReactElement {
  return (
    <li>
      <label>
        <input type="checkbox" checked={todo.done} onChange={() => onToggle(todo.id)} />
        {todo.title}
      </label>
    </li>
  );
}
