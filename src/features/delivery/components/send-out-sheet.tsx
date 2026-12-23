import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { usePartnerName, useRiders } from '../api/use-delivery-data';
import { useDeliveryStep } from '../api/use-delivery-step';
import type { DeliverySheetProps } from './fail-sheet';

/** Our rider is picked by name; a partner's rider just collects it. */
export function SendOutSheet({ order, onClose }: DeliverySheetProps) {
  const t = useTranslations('delivery.sendOut');
  const step = useDeliveryStep();
  const { run } = useMutationFeedback();
  const [riderId, setRiderId] = useState<string | null>(null);
  const partner = usePartnerName(order.deliveryPartnerId);
  const send = async () => {
    const task = step.mutateAsync({
      orderId: order.id,
      status: 'PICKED_UP',
      riderId: riderId ?? undefined,
    });
    if (await run(task, t('done', { number: order.number }))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { number: order.number })}
      description={partner ? t('partnerHint', { partner }) : t('riderHint')}
      confirmLabel={partner ? t('handedToPartner') : t('confirm')}
      isDisabled={!partner && !riderId}
      isPending={step.isPending}
      onConfirm={send}
    >
      {partner ? null : <RiderChoice value={riderId} onChange={setRiderId} />}
    </ConfirmSheet>
  );
}

interface RiderChoiceProps {
  value: string | null;
  onChange: (id: string) => void;
}

function RiderChoice({ value, onChange }: RiderChoiceProps) {
  const t = useTranslations('delivery.sendOut');
  const { data: riders } = useRiders();
  if (!riders) return <Skeleton height={120} />;
  if (!riders.length) return <Txt tone="inkMuted">{t('noRiders')}</Txt>;
  return (
    <Stack gap={2} accessibilityRole="radiogroup" accessibilityLabel={t('rider')}>
      {riders.map((rider) => (
        <CheckRow
          key={rider.id}
          isRadio
          label={rider.name}
          detail={rider.phone ?? undefined}
          isChecked={rider.id === value}
          onChange={() => onChange(rider.id)}
        />
      ))}
    </Stack>
  );
}
