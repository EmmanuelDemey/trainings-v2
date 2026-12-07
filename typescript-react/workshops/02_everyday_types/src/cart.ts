// The cart of a small online shop. Prices are in cents: no floating-point
// surprise on a total.

/**
 * TODO 1: a product of the catalog. Its `id` and its `tags` never change once
 * it is created, and `discount` — a percentage off — only exists when the
 * product is on sale.
 */
export interface Product {
  readonly id: string;
  name: string;
  /** In cents. */
  price: number;
  tags: readonly string[];
  discount?: number;
}


/** TODO 2: the currencies the shop sells in — and the type derived from them. */
export const CURRENCIES = ['EUR', 'USD', 'GBP'] as const;

export type Currency = (typeof CURRENCIES)[number];

/**
 * TODO 2: the shipping fee, in cents, per currency — every currency, and
 * nothing else, without losing the keys of the object.
 */
export const SHIPPING = {
  EUR: 490,
  USD: 590,
  GBP: 450,
} satisfies Record<string, number>;

export function shippingFor(currency: Currency): number {
  return SHIPPING[currency];
}

/** TODO 3: one line of the cart — a product, then how many of it. */
export type CartLine = [product: Product, quantity: number];


/** TODO 3: the price of a line, in cents, its discount applied. */
export function lineTotal([product, quantity]: CartLine): number {
  const discount = product.discount ?? 0
  return (product.price * quantity * (100 -  discount)) / 100 ;
}

/** TODO 3: the price of the whole cart, in cents — as many lines as you like. */
export function cartTotal(...lines: CartLine[]): number {
  return lines.reduce((total, line)  => total + lineTotal(line), 0);
}

/** TODO 4: a quantity typed in an `<input>`, or read from the URL: checked before use. */
export function parseQuantity(input: unknown): number {
  const value = Number(input);

  if (isNaN(value) || value < 0) throw new Error('')

  return value
}
