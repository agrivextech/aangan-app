import { Globe, MonitorSmartphone, QrCode, Send } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { HOME_PATHS, isKioskOrder, isOnlineOrder, type Order } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useColors } from '@/theme/use-colors';
import { useAcceptOrder, useRejectOrder } from '../api/use-approval';
import { OnlineContact } from './online-contact';
import { ReasonSheet } from './reason-sheet';

const REASONS = {
  table: ['wrongTable', 'notServing', 'duplicate'],
  online: ['notServing', 'tooBusy', 'tooFar', 'noAnswer'],
  kiosk: ['notPaid', 'notServing', 'tooBusy'],
} as const;

const DONE = { table: 'done', online: 'doneOnline', kiosk: 'doneKiosk' } as const;

function originKey(order: Order): keyof typeof REASONS {
  if (isKioskOrder(order)) return 'kiosk';
  return isOnlineOrder(order) ? 'online' : 'table';
}

function originOf(order: Order) {
  if (isOnlineOrder(order)) return { Icon: Globe, hint: 'hintOnline' } as const;
  if (isKioskOrder(order)) return { Icon: MonitorSmartphone, hint: 'hintKiosk' } as const;
  return { Icon: QrCode, hint: 'hint' } as const;
}

/** Replaces the send buttons while a guest's own order waits for someone to check it. */
export function ApprovalBar({ order }: { order: Order }) {
  const t = useTranslations('guestRequests.approval');
  const colors = useColors();
  const accept = useAcceptOrder();
  const { run } = useMutationFeedback();
  const [isRejecting, setIsRejecting] = useState(false);
  const isOnline = isOnlineOrder(order);
  const { Icon, hint } = originOf(order);
  return (
    <Stack gap={3}>
      {isOnline ? <OnlineContact order={order} /> : null}
      <Row gap={2} align="flex-start">
        <Icon size={18} color={colors.warning} />
        <Txt size="sm" style={{ flex: 1 }}>
          {t(hint)}
        </Txt>
      </Row>
      <Row gap={2}>
        <Button
          size="lg"
          variant="secondary"
          label={t('reject')}
          onPress={() => setIsRejecting(true)}
        />
        <Button
          isWide
          size="lg"
          icon={Send}
          label={t('accept')}
          isLoading={accept.isPending}
          onPress={() => run(accept.mutateAsync(order.id), t('accepted', { number: order.number }))}
        />
      </Row>
      <RejectSheet order={order} isOpen={isRejecting} onClose={() => setIsRejecting(false)} />
    </Stack>
  );
}

interface RejectSheetProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

function RejectSheet({ order, isOpen, onClose }: RejectSheetProps) {
  const t = useTranslations('guestRequests.reject');
  const router = useRouter();
  const reject = useRejectOrder();
  const { run } = useMutationFeedback();
  const origin = originKey(order);
  const send = async (reason: string) => {
    const done = t(DONE[origin]);
    if (await run(reject.mutateAsync({ id: order.id, reason }), done)) {
      router.dismissTo(HOME_PATHS[order.type]);
    }
  };
  return (
    <ReasonSheet
      title={t('title', { number: order.number })}
      confirmLabel={t('confirm')}
      reasons={REASONS[origin].map((key) => t(`reasons.${key}`))}
      isOpen={isOpen}
      onClose={onClose}
      isPending={reject.isPending}
      onConfirm={send}
    />
  );
}
