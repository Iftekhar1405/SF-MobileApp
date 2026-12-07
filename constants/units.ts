/**
 * Ordering unit. Customers order in sets and 1 set is always 6 pairs
 * ("Pair of 6"). Product.price is per pair; the backend prices a cart line as
 * price x 6 x sets.
 */
export const PAIRS_PER_SET = 6;
export const SET_LABEL = 'Pair of 6';

export function pairsForSets(sets: number): number {
  return (Number(sets) || 0) * PAIRS_PER_SET;
}

export function setPrice(pairPrice: number): number {
  return (Number(pairPrice) || 0) * PAIRS_PER_SET;
}

/** "2 × Pair of 6" */
export function formatSets(sets: number): string {
  return `${sets} × ${SET_LABEL}`;
}
