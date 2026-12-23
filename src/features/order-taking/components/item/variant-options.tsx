import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { CheckRow } from '@/components/ui/check-row';
import { Section } from '@/components/ui/section';
import { Txt } from '@/components/ui/txt';
import type { PosVariant } from '@/features/menu';
import { useLocalName } from '@/i18n/use-local-name';

export interface VariantOptionsProps {
  variants: PosVariant[];
  value: string | undefined;
  onChange: (variantId: string) => void;
}

export function VariantOptions({ variants, value, onChange }: VariantOptionsProps) {
  const t = useTranslations('order.item');
  const localName = useLocalName();
  if (variants.length === 0) return null;
  return (
    <Section title={t('size')}>
      {variants.map((variant) => (
        <CheckRow
          key={variant.id}
          isRadio
          label={localName(variant)}
          isChecked={value === variant.id}
          isDisabled={variant.isSoldOut}
          onChange={() => onChange(variant.id)}
          trailing={
            variant.isSoldOut ? (
              <Txt size="sm" tone="danger">
                {t('soldOut')}
              </Txt>
            ) : (
              <Amount paisa={variant.price} />
            )
          }
        />
      ))}
    </Section>
  );
}
