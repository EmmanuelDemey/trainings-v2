// One todo of the list. Driven by tests/TodoItem.spec.tsx.

import type { Todo } from "./todo";

/**
 * TODO 5: a `<li>` holding a checkbox labelled with the title — checked when
 * the todo is done. Clicking it calls `onToggle` with the id of the todo.
 */
interface TodoItemProps {
  todo: Todo
  onToggle: (id: number) => void
}

export function TodoItem({ todo, onToggle }: TodoItemProps) {
  return <li><label><input type="checkbox" checked={todo.done} onClick={() => onToggle(todo.id)} />{todo.title}</label></li>;
}
