import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { AddonGroup } from '@/features/menu';
import { useLocalName } from '@/i18n/use-local-name';
import { formatMoney } from '@/lib/format/money';
import { pickedIn } from '../../lib/addon-rules';

export interface AddonOptionsProps {
  group: AddonGroup;
  picked: string[];
  isShort: boolean;
  onToggle: (group: AddonGroup, addonId: string) => void;
}

export function AddonOptions({ group, picked, isShort, onToggle }: AddonOptionsProps) {
  const t = useTranslations('order.item');
  const localName = useLocalName();
  const isFull = group.maxSelect > 1 && pickedIn(picked, group) >= group.maxSelect;
  return (
    <Stack gap={2}>
      <Row justify="space-between" gap={3}>
        <Txt weight="semibold">{localName(group)}</Txt>
        <GroupRule group={group} isShort={isShort} />
      </Row>
      {group.addons
        .filter((addon) => addon.isActive)
        .map((addon) => {
          const isChecked = picked.includes(addon.id);
          return (
            <CheckRow
              key={addon.id}
              isRadio={group.maxSelect === 1}
              label={localName(addon)}
              isChecked={isChecked}
              isDisabled={isFull && !isChecked}
              onChange={() => onToggle(group, addon.id)}
              trailing={
                <Txt tone="inkMuted" isNumeric>
                  {addon.price ? `+ ${formatMoney(addon.price)}` : t('free')}
                </Txt>
              }
            />
          );
        })}
    </Stack>
  );
}

function GroupRule({ group, isShort }: { group: AddonGroup; isShort: boolean }) {
  const t = useTranslations('order.item');
  const { minSelect: min, maxSelect: max } = group;
  const range = min === max ? t('pickExactly', { min }) : t('pickRange', { min, max });
  return (
    <Txt size="sm" tone={isShort ? 'danger' : 'inkMuted'}>
      {min === 0 ? t('upTo', { max }) : range}
    </Txt>
  );
}
