import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { DateField } from '@/components/ui/date-picker';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useVoucherForm, type VoucherForm } from '../hooks/use-voucher-form';
import type { Voucher } from '../types';
import { ActionSheet } from './action-sheet';
import { MoneyField } from './money-field';

/** Sells a prepaid gift voucher, then shows its code to write on the card. */
export function VoucherSheet({ onClose }: { onClose: () => void }) {
  const t = useTranslations('drawer.voucher');
  const [sold, setSold] = useState<Voucher | null>(null);
  const form = useVoucherForm(setSold);
  if (sold) return <SoldVoucher code={sold.code} onClose={onClose} />;
  return (
    <ActionSheet
      title={t('title')}
      description={t('description')}
      submitLabel={t('submit')}
      isValid={form.isValid}
      isPending={form.isPending}
      onSubmit={form.submit}
      onClose={onClose}
    >
      <VoucherFields form={form} />
    </ActionSheet>
  );
}

function VoucherFields({ form }: { form: VoucherForm }) {
  const t = useTranslations('drawer.voucher');
  return (
    <>
      <MoneyField label={t('value')} value={form.valueText} onChange={form.setValueText} />
      <Field label={t('paidWith')}>
        <Select
          label={t('paidWith')}
          value={form.methodId}
          options={form.methods.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={form.setMethodId}
        />
      </Field>
      <TextField
        label={t('reference')}
        hint={t('referenceHint')}
        isOptional
        maxLength={80}
        value={form.reference}
        onChange={form.setReference}
      />
      <Field label={t('expiresOn')} hint={t('expiresOnHint')} isOptional>
        <DateField label={t('expiresOn')} value={form.expiresOn} onChange={form.setExpiresOn} />
      </Field>
    </>
  );
}

function SoldVoucher({ code, onClose }: { code: string; onClose: () => void }) {
  const t = useTranslations('drawer.voucher');
  const colors = useColors();
  return (
    <ActionSheet
      title={t('soldTitle')}
      description={t('soldDescription')}
      submitLabel={t('done')}
      isPending={false}
      onSubmit={onClose}
      onClose={onClose}
    >
      <View style={[styles.code, { backgroundColor: colors.sunken }]}>
        <Txt size="xl" weight="semibold" align="center" selectable>
          {code}
        </Txt>
      </View>
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  code: { borderRadius: radius.md, padding: space(6) },
});
