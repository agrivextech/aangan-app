import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { useMoveDeposit } from '../api/use-bookings';
import { depositDue } from '../lib/deposit';
import {
  depositSchema,
  MAX_DEPOSIT,
  toDepositInput,
  type DepositValues,
} from '../schemas/deposit.schema';
import type { Booking } from '../types';

export interface DepositSheetProps {
  booking: Booking;
  kind: 'take' | 'return';
  onClose: () => void;
}

/** Credit and vouchers move no money, so they cannot carry a deposit. */
const NOT_MONEY = ['CUSTOMER_CREDIT', 'GIFT_VOUCHER'];

/** Money in for a booking, or back to the guest. Mounted while it is open. */
export function DepositSheet(props: DepositSheetProps) {
  const { booking, kind, onClose } = props;
  const t = useTranslations(`bookings.deposit.${kind}`);
  const td = useTranslations('bookings.deposit');
  const { data: methods = [] } = usePaymentMethods();
  const { control, submit, isPending } = useDepositForm(props);
  const options = methods
    .filter(({ type }) => !NOT_MONEY.includes(type))
    .map(({ id, name }) => ({ value: id, label: name }));
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { name: booking.guestName })}
      description={t('description', { amount: formatMoney(booking.depositLeft) })}
      confirmLabel={t('submit')}
      isPending={isPending}
      onConfirm={() => void submit()}
    >
      <FormField control={control} name="amount" label={td('amount')} as={MoneyInput} />
      <ControlledField control={control} name="paymentMethodId" label={t('method')}>
        {(picker) => <Select {...picker} placeholder={td('pickMethod')} options={options} />}
      </ControlledField>
      <FormField
        control={control}
        name="reference"
        label={td('reference')}
        hint={td('referenceHint')}
        isOptional
      />
    </ConfirmSheet>
  );
}

function useDepositForm({ booking, kind, onClose }: DepositSheetProps) {
  const t = useTranslations(`bookings.deposit.${kind}`);
  const [clientId] = useState(newClientId);
  const move = useMoveDeposit();
  const { run } = useMutationFeedback();
  const isTaking = kind === 'take';
  const usual = isTaking ? depositDue(booking) : booking.depositLeft;
  const { control, handleSubmit } = useForm<DepositValues>({
    resolver: zodResolver(depositSchema(isTaking ? MAX_DEPOSIT : booking.depositLeft)),
    defaultValues: {
      amount: usual ? toRupeesInput(usual) : '',
      paymentMethodId: '',
      reference: '',
    },
  });
  const submit = handleSubmit(async (values) => {
    const body = toDepositInput(values, clientId);
    const task = move.mutateAsync({ id: booking.id, kind, body });
    if (await run(task, t('done', { amount: formatMoney(body.amount) }))) onClose();
  });
  return { control, submit, isPending: move.isPending };
}
