import { create } from 'zustand';
import { usePreferences } from '@/lib/storage/preferences';
import { kv } from '@/lib/storage/kv';
import { BUILT_IN, productName, type Product } from './product';

const KEY = 'product';

/** Kept on the phone, so it opens with the right name and colours without internet too. */
export const useProduct = create<Product>()(() => BUILT_IN);

export async function loadProduct(): Promise<void> {
  const saved = await kv.get<Product>(KEY).catch(() => undefined);
  if (saved) useProduct.setState({ ...BUILT_IN, ...saved });
}

export function keepProduct(product: Product): void {
  useProduct.setState(product);
  void kv.set(KEY, product);
}

export function useProductName(): string {
  const locale = usePreferences((state) => state.locale);
  return productName(useProduct(), locale);
}
