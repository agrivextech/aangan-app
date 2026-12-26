import { PackageSearch, RotateCcw, Sparkles, Wrench } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { MenuSheet, type MenuAction } from '@/components/ui/menu-sheet';
import { useCan, useHasPart } from '@/features/auth';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSetCondition } from '../../api/use-house';
import type { CleaningRoom, RoomCondition } from '../../types';
import { ReportSheet } from '../repairs/report-sheet';
import { FoundSheet } from './found-sheet';

export interface RoomMenuProps {
  room: CleaningRoom;
  isOpen: boolean;
  onClose: () => void;
}

/** What a cleaner may need besides the next step, without leaving the list. */
export function RoomMenu({ room, isOpen, onClose }: RoomMenuProps) {
  const t = useTranslations('hotel');
  const [form, setForm] = useState<'repair' | 'found' | null>(null);
  const marks = useMarks(room);
  const hasPart = useHasPart();
  const can = useCan();
  const actions: MenuAction[] = can('housekeeping.edit') ? [...marks] : [];
  if (hasPart('REPAIRS') && can('repair.add'))
    actions.push({
      key: 'repair',
      label: t('repairs.add'),
      icon: Wrench,
      onPress: () => setForm('repair'),
    });
  if (hasPart('LOST_PROPERTY') && can('lost_item.add'))
    actions.push({
      key: 'found',
      label: t('lost.add'),
      icon: PackageSearch,
      onPress: () => setForm('found'),
    });
  const close = () => setForm(null);
  return (
    <>
      <MenuSheet
        isOpen={isOpen}
        onClose={onClose}
        title={t('house.roomTitle', { room: room.number })}
        description={room.roomType}
        actions={actions}
      />
      {form === 'repair' ? <ReportSheet roomId={room.roomId} onClose={close} /> : null}
      {form === 'found' ? <FoundSheet room={room} onClose={close} /> : null}
    </>
  );
}

/** Straight to clean, or back to dirty when something was missed. */
function useMarks({ roomId, number, condition }: CleaningRoom): MenuAction[] {
  const t = useTranslations('hotel.house');
  const set = useSetCondition();
  const { run } = useMutationFeedback();
  const mark = (to: RoomCondition) => () =>
    void run(set.mutateAsync({ id: roomId, condition: to }), t('changed', { room: number }));
  if (condition === 'DIRTY')
    return [{ key: 'clean', label: t('mark.CLEAN'), icon: Sparkles, onPress: mark('CLEAN') }];
  return [{ key: 'dirty', label: t('mark.DIRTY'), icon: RotateCcw, onPress: mark('DIRTY') }];
}
