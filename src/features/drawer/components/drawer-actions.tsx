import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Gift,
  Lock,
  type LucideIcon,
  Receipt,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { useCan, useHasPart } from '@/features/auth';
import type { Drawer } from '../types';
import { CloseSheet } from './close-sheet';
import { ExpenseSheet } from './expense-sheet';
import { MoveSheet } from './move-sheet';
import { VoucherSheet } from './voucher-sheet';

type Action = 'cashIn' | 'cashOut' | 'expense' | 'voucher' | 'close';

const ICONS: Record<Action, LucideIcon> = {
  cashIn: ArrowDownToLine,
  cashOut: ArrowUpFromLine,
  expense: Receipt,
  voucher: Gift,
  close: Lock,
};

export interface DrawerActionsProps {
  drawer: Drawer;
  onClosed: (drawer: Drawer) => void;
}

export function DrawerActions({ drawer, onClosed }: DrawerActionsProps) {
  const t = useTranslations('drawer.actions');
  const can = useCan();
  const hasPart = useHasPart();
  const [open, setOpen] = useState<Action | null>(null);
  const actions: Action[] = ['cashIn', 'cashOut'];
  if (hasPart('EXPENSES') && can('expense.add')) actions.push('expense');
  if (hasPart('VOUCHERS') && can('gift_voucher.add')) actions.push('voucher');
  return (
    <Stack gap={2}>
      <Row gap={2} isWrapped>
        {actions.map((action) => (
          <Button
            key={action}
            isWide
            variant="secondary"
            icon={ICONS[action]}
            label={t(action)}
            onPress={() => setOpen(action)}
          />
        ))}
      </Row>
      <Button size="lg" icon={ICONS.close} label={t('close')} onPress={() => setOpen('close')} />
      <OpenSheet action={open} drawer={drawer} onClosed={onClosed} onClose={() => setOpen(null)} />
    </Stack>
  );
}

interface OpenSheetProps extends DrawerActionsProps {
  action: Action | null;
  onClose: () => void;
}

/** Each opens fresh, so nothing typed the last time is still there. */
function OpenSheet({ action, drawer, onClosed, onClose }: OpenSheetProps) {
  switch (action) {
    case 'cashIn':
      return <MoveSheet type="CASH_IN" onClose={onClose} />;
    case 'cashOut':
      return <MoveSheet type="CASH_OUT" onClose={onClose} />;
    case 'expense':
      return <ExpenseSheet onClose={onClose} />;
    case 'voucher':
      return <VoucherSheet onClose={onClose} />;
    case 'close':
      return <CloseSheet drawer={drawer} onClosed={onClosed} onClose={onClose} />;
    case null:
      return null;
  }
}
