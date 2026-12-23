import { MapPin } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { IconButton } from '@/components/ui/icon-button';
import { OrderWorkspace } from '@/features/order-taking';
import type { DeliveryDetails } from '@/features/orders';
import { useBackHandler } from '@/hooks/use-back-handler';
import { EMPTY_DRAFT } from '../lib/details';
import { DetailsForm } from './details/details-form';

/** Details first, then the menu; the details can be changed until the order is sent. */
export function NewDeliveryScreen() {
  const t = useTranslations('delivery.details');
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [details, setDetails] = useState<DeliveryDetails | null>(null);
  const change = () => setDetails(null);
  useBackHandler(!!details, change);
  if (!details) return <DetailsForm draft={draft} onChange={setDraft} onDone={setDetails} />;
  return (
    <OrderWorkspace
      target={{ type: 'DELIVERY', details }}
      barAction={<IconButton icon={MapPin} label={t('change')} onPress={change} />}
    />
  );
}
