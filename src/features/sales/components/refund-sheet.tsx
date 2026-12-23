import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { type UseFormReturn, useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { ControlledField } from '@/components/ui/controlled-field';
import { FormField } from '@/components/ui/form-field';
import { MoneyInput } from '@/components/ui/money-input';
import { Select } from '@/components/ui/select';
import { usePaymentMethods } from '@/features/billing';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { formatMoney } from '@/lib/format/money';
import { toRupeesInput } from '@/lib/format/money-input';
import { newClientId } from '@/lib/utils/client-id';
import { useRefund } from '../api/use-sales-bills';
import { refundSchema, toRefund, type RefundValues } from '../schemas/refund.schema';
import type { CreditNote } from '../types';

export interface RefundSheetProps {
  note: CreditNote;
  onClose: () => void;
}

/** Gives the guest money back for a credit note, through any method the branch takes. */
export function RefundSheet({ note, onClose }: RefundSheetProps) {
  const t = useTranslations('sales.refund');
  const { form, submit, isPending } = useRefundForm(note, onClose);
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { number: note.number })}
      description={t('description', { amount: formatMoney(note.refundable) })}
      confirmLabel={t('submit')}
      isPending={isPending}
      onConfirm={() => void submit()}
    >
      <RefundFields form={form} />
    </ConfirmSheet>
  );
}

const hintOf = (type: string) => {
  if (type === 'CASH') return 'cash';
  if (type === 'CUSTOMER_CREDIT') return 'credit';
  return type === 'GIFT_VOUCHER' ? 'voucher' : 'other';
};

/** The picked method decides the hint and whether a voucher code is needed. */
function RefundFields({ form }: { form: UseFormReturn<RefundValues> }) {
  const t = useTranslations('sales.refund');
  const { control, setValue } = form;
  const { data: methods = [] } = usePaymentMethods();
  const methodId = useWatch({ control, name: 'paymentMethodId' });
  const typeOf = (id: string) => methods.find((method) => method.id === id)?.type;
  const type = typeOf(methodId);
  const needsCode = type === 'GIFT_VOUCHER';
  return (
    <>
      <FormField control={control} name="amount" label={t('amount')} as={MoneyInput} />
      <ControlledField
        control={control}
        name="paymentMethodId"
        label={t('method')}
        hint={type && t(`hint.${hintOf(type)}`)}
      >
        {({ onChange, ...picker }) => (
          <Select
            {...picker}
            placeholder={t('pickMethod')}
            options={methods.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={(id) => {
              onChange(id);
              setValue('needsCode', typeOf(id) === 'GIFT_VOUCHER');
            }}
          />
        )}
      </ControlledField>
      <FormField
        control={control}
        name="reference"
        label={t(needsCode ? 'voucherCode' : 'reference')}
        isOptional={!needsCode}
      />
    </>
  );
}

/** One client id per sheet, so a double tap cannot give the money back twice. */
function useRefundForm(note: CreditNote, onDone: () => void) {
  const t = useTranslations('sales.refund');
  const [clientId] = useState(newClientId);
  const refund = useRefund();
  const { run } = useMutationFeedback();
  const form = useForm<RefundValues>({
    resolver: zodResolver(refundSchema(note.refundable)),
    defaultValues: {
      amount: toRupeesInput(note.refundable),
      paymentMethodId: '',
      needsCode: false,
      reference: '',
    },
  });
  const submit = form.handleSubmit(async (values) => {
    const body = toRefund(values, clientId);
    const task = refund.mutateAsync({ noteId: note.id, body });
    if (await run(task, t('done', { amount: formatMoney(body.amount) }))) onDone();
  });
  return { form, submit, isPending: refund.isPending };
}
