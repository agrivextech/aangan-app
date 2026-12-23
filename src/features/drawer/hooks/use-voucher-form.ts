import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { parseRupees } from '@/lib/format/money-input';
import { newClientId } from '@/lib/utils/client-id';
import { useSellVoucher, useVoucherMethods } from '../api/use-sell-voucher';
import { MAX_PAISA } from '../lib/limits';
import type { Voucher } from '../types';

const MIN_PAISA = 100;

export function useVoucherForm(onSold: (voucher: Voucher) => void) {
  const t = useTranslations('drawer.voucher');
  const methods = useVoucherMethods(true);
  const sell = useSellVoucher();
  const { run } = useMutationFeedback();
  const [valueText, setValueText] = useState('');
  const [picked, setMethodId] = useState('');
  const [reference, setReference] = useState('');
  const [expiresOn, setExpiresOn] = useState('');
  // One id per sale, so a retry after a dropped connection sells one voucher.
  const [clientId] = useState(newClientId);
  const methodId = picked || (methods.data?.[0]?.id ?? '');
  const value = parseRupees(valueText) ?? 0;
  const submit = async () => {
    if (!methodId) return;
    const sale = { clientId, paymentMethodId: methodId, reference: reference.trim() || undefined };
    const body = { value, sale, expiresOn: expiresOn || undefined };
    await run(sell.mutateAsync(body).then(onSold), t('sold'));
  };
  return {
    methods: methods.data ?? [],
    ...{ valueText, setValueText, methodId, setMethodId },
    ...{ reference, setReference, expiresOn, setExpiresOn },
    submit,
    isValid: Boolean(methodId) && value >= MIN_PAISA && value <= MAX_PAISA,
    isPending: sell.isPending,
  };
}

export type VoucherForm = ReturnType<typeof useVoucherForm>;
