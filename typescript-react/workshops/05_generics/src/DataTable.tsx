// A table whose columns are keys of the rows: a column the rows do not have is a
// compile error, and each cell is typed by its column.
import type { ReactNode } from 'react';

/** TODO 2: only keys the rows have, and `renderCell` receives `T[K]`. */
export interface DataTableProps<T, K extends keyof T> {
  rows: T[];
  columns: K[];
  getRowKey: (row: T) => string;
  renderCell?: (value: T[K], column: K) => ReactNode;
}

export function DataTable<A, B extends keyof A>({ rows, columns, getRowKey, renderCell }: DataTableProps<A, B>) {
  return <table />;
}
