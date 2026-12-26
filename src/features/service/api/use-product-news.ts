import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { publicApi } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { keepProduct } from '@/lib/product/product-state';

const EVERY_MS = 10 * 60_000;

/** Asks now and then whether the product's name, logo or colours changed. */
export function useProductNews(): void {
  const { data } = useQuery({
    queryKey: ['product'],
    queryFn: async () => unwrap(await publicApi.GET('/v1/product')),
    refetchInterval: EVERY_MS,
  });
  useEffect(() => {
    if (data) keepProduct(data);
  }, [data]);
}
