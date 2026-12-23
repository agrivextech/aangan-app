import { Ban, Gift, Pencil } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { MenuSheet } from '@/components/ui/menu-sheet';
import { useCan } from '@/features/auth';
import type { OrderLine } from '@/features/orders';
import { useLocalName } from '@/i18n/use-local-name';
import { isUnsent } from '../../lib/line-status';

export type LineKind = 'edit' | 'complimentary' | 'cancel';

export interface PickedLine {
  line: OrderLine;
  kind: LineKind;
}

const ICONS = { edit: Pencil, complimentary: Gift, cancel: Ban };

/** What this person may do to a saved line; the kitchen's progress decides most of it. */
export function useLineKinds(isEditable: boolean) {
  const can = useCan();
  const canCancelSent = can('order.cancel_item');
  const canGift = can('order.complimentary');
  return (line: OrderLine): LineKind[] => {
    if (!isEditable || line.status === 'CANCELLED') return [];
    const unsent = isUnsent(line);
    const kinds: LineKind[] = [];
    if (unsent) kinds.push('edit');
    if (canGift && !line.isComplimentary) kinds.push('complimentary');
    if (unsent || canCancelSent) kinds.push('cancel');
    return kinds;
  };
}

export interface LineActionsSheetProps {
  line: OrderLine | null;
  kinds: LineKind[];
  onPick: (picked: PickedLine) => void;
  onClose: () => void;
}

export function LineActionsSheet({ line, kinds, onPick, onClose }: LineActionsSheetProps) {
  const t = useTranslations('order.lineActions');
  const localName = useLocalName();
  if (!line) return null;
  return (
    <MenuSheet
      isOpen
      onClose={onClose}
      title={localName(line)}
      actions={kinds.map((kind) => ({
        key: kind,
        label: t(kind),
        icon: ICONS[kind],
        isDanger: kind === 'cancel',
        onPress: () => onPick({ line, kind }),
      }))}
    />
  );
}
