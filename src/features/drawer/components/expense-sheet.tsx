import { useTranslations } from 'use-intl';
import { Field } from '@/components/ui/field';
import { Note } from '@/components/ui/note';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { useExpenseForm } from '../hooks/use-expense-form';
import { ActionSheet } from './action-sheet';
import { MoneyField } from './money-field';

/** Gas, milk, a plumber: paid from the drawer and filed as an expense in one step. */
export function ExpenseSheet({ onClose }: { onClose: () => void }) {
  const t = useTranslations('drawer.expense');
  const form = useExpenseForm(onClose);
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
      {form.hasNoCategories ? (
        <Note tone="warning" text={t('noCategories')} />
      ) : (
        <Field label={t('category')}>
          <Select
            label={t('category')}
            placeholder={t('pickCategory')}
            value={form.categoryId}
            options={form.categories.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={form.setCategoryId}
          />
        </Field>
      )}
      <MoneyField label={t('amount')} value={form.amountText} onChange={form.setAmountText} />
      <TextField
        label={t('note')}
        isOptional
        maxLength={300}
        value={form.note}
        onChange={form.setNote}
      />
    </ActionSheet>
  );
}
