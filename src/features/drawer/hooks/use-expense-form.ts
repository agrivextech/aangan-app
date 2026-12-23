import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { parseRupees } from '@/lib/format/money-input';
import { newClientId } from '@/lib/utils/client-id';
import { useCashMethod, useExpenseCategories, usePayExpense } from '../api/use-expense';
import { MAX_PAISA } from '../lib/limits';

export function useExpenseForm(onDone: () => void) {
  const t = useTranslations('drawer.expense');
  const categories = useExpenseCategories(true);
  const method = useCashMethod();
  const pay = usePayExpense();
  const { run } = useMutationFeedback();
  const [categoryId, setCategoryId] = useState('');
  const [amountText, setAmountText] = useState('');
  const [note, setNote] = useState('');
  // One id per expense being entered, so a retry after a dropped connection files it once.
  const [clientId] = useState(newClientId);
  const amount = parseRupees(amountText) ?? 0;
  const submit = async () => {
    if (!categoryId || !method.data) return;
    const what = { categoryId, amount, note: note.trim() || undefined };
    const body = { ...what, paymentMethodId: method.data.id, clientId };
    if (await run(pay.mutateAsync(body), t('done'))) onDone();
  };
  return {
    categories: categories.data ?? [],
    ...{ categoryId, setCategoryId, amountText, setAmountText, note, setNote, submit },
    hasNoCategories: categories.data?.length === 0,
    isValid: Boolean(categoryId && method.data) && amount > 0 && amount <= MAX_PAISA,
    isPending: pay.isPending,
  };
}
