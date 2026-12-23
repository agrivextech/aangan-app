import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { Field } from '@/components/ui/field';
import { MoneyInput } from '@/components/ui/money-input';
import { Section } from '@/components/ui/section';
import { TextField } from '@/components/ui/text-field';
import type { DetailsForm } from './use-details-form';

const MAX_TEXT = 300;

export function PlaceFields({ form }: { form: DetailsForm }) {
  const t = useTranslations('delivery.details');
  const tf = useTranslations('form');
  const { draft } = form;
  const hasChargeProblem = form.problemOf('charge');
  return (
    <>
      <SavedAddresses form={form} />
      <TextField
        label={t('address')}
        hint={t('addressHint')}
        error={form.problemOf('address') ? tf('required') : undefined}
        isOptional={draft.partnerId !== null}
        maxLength={MAX_TEXT}
        value={draft.address}
        onChange={(address) => form.set({ address })}
        input={{ multiline: true }}
      />
      <Field label={t('charge')} error={hasChargeProblem ? tf('money') : undefined}>
        <MoneyInput
          accessibilityLabel={t('charge')}
          placeholder="0"
          value={draft.charge}
          isInvalid={hasChargeProblem}
          onChangeText={(charge) => form.set({ charge })}
        />
      </Field>
      <TextField
        isOptional
        label={t('note')}
        placeholder={t('notePlaceholder')}
        maxLength={MAX_TEXT}
        value={draft.note}
        onChange={(note) => form.set({ note })}
      />
    </>
  );
}

function SavedAddresses({ form }: { form: DetailsForm }) {
  const t = useTranslations('delivery.details');
  const { savedAddresses, address } = form.draft;
  if (!savedAddresses.length) return null;
  return (
    <Section title={t('savedAddresses')}>
      {savedAddresses.map((saved) => (
        <CheckRow
          key={saved}
          isRadio
          label={saved}
          isChecked={saved === address}
          onChange={() => form.set({ address: saved })}
        />
      ))}
    </Section>
  );
}
