import type { Cart, CartItem } from '@/types/models';
import { PAIRS_PER_SET } from '@/constants/units';

export function isPopulatedProduct(
  p: CartItem['productId']
): p is import('@/types/models').Product {
  return typeof p === 'object' && p !== null && '_id' in p;
}

export function cartQtyForProduct(cart: Cart | undefined, productId: string): number {
  if (!cart?.items?.length) return 0;
  return cart.items.reduce((sum, item) => {
    const pid = isPopulatedProduct(item.productId)
      ? item.productId._id
      : String(item.productId);
    return pid === productId ? sum + item.quantity : sum;
  }, 0);
}

export function cartLinesForProduct(
  cart: Cart | undefined,
  productId: string
): CartItem[] {
  if (!cart?.items?.length) return [];
  return cart.items.filter((item) => {
    const pid = isPopulatedProduct(item.productId)
      ? item.productId._id
      : String(item.productId);
    return pid === productId;
  });
}

/** Pairs in a cart line: quantity counts sets, and 1 set = 6 pairs. */
export function itemDisplayQty(item: Pick<CartItem, 'quantity' | 'itemSet'>): number {
  return item.quantity * PAIRS_PER_SET;
}

export function itemsDisplayQty(items: Pick<CartItem, 'quantity' | 'itemSet'>[] = []): number {
  return items.reduce((sum, item) => sum + itemDisplayQty(item), 0);
}

export function cartDisplayQty(cart: Cart | undefined): number {
  return itemsDisplayQty(cart?.items ?? []);
}

export function cartDisplayQtyForProduct(
  cart: Cart | undefined,
  productId: string
): number {
  if (!cart?.items?.length) return 0;
  return cart.items.reduce((sum, item) => {
    const pid = isPopulatedProduct(item.productId)
      ? item.productId._id
      : String(item.productId);
    return pid === productId ? sum + itemDisplayQty(item) : sum;
  }, 0);
}

export function formatDisplayQty(qty: number): string {
  return `${qty} pair${qty === 1 ? '' : 's'}`;
}
