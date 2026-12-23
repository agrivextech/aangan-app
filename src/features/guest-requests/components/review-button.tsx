import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { orderPath } from '@/features/orders';

/** An order from outside opens first, so someone reads it before the kitchen does. */
export function ReviewButton({ orderId }: { orderId: string }) {
  const t = useTranslations('guestRequests');
  const router = useRouter();
  return (
    <Button isWide label={t('reviewOnline')} onPress={() => router.push(orderPath(orderId))} />
  );
}
