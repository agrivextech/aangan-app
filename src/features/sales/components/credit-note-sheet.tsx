import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { type UseFormReturn, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { FormField } from '@/components/ui/form-field';
import { Note } from '@/components/ui/note';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Segmented } from '@/components/ui/segmented';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useFormIssue } from '@/i18n/use-form-issue';
import { newClientId } from '@/lib/utils/client-id';
import { useIssueCreditNote } from '../api/use-sales-bills';
import {
  creditNoteSchema,
  toCreditNote,
  toCreditNoteValues,
  type CreditNoteOutput,
  type CreditNoteValues,
} from '../schemas/credit-note.schema';
import type { SaleBill } from '../types';

export interface CreditNoteSheetProps {
  bill: SaleBill;
  onClose: () => void;
}

type Form = UseFormReturn<CreditNoteValues, unknown, CreditNoteOutput>;

/** Takes back part or all of an issued bill; the bill itself is never edited. */
export function CreditNoteSheet({ bill, onClose }: CreditNoteSheetProps) {
  const t = useTranslations('sales.credit');
  const { form, submit, isPending } = useCreditForm(bill, onClose);
  const scope = useWatch({ control: form.control, name: 'scope' });
  return (
    <ConfirmSheet
      isOpen
      isDanger
      onClose={onClose}
      title={t('title', { number: bill.number })}
      description={t('description')}
      confirmLabel={t('submit')}
      isPending={isPending}
      onConfirm={() => void submit()}
    >
      <Segmented
        label={t('scope')}
        value={scope}
        options={[
          { value: 'whole', label: t('whole') },
          { value: 'lines', label: t('lines') },
        ]}
        onChange={(value) => form.setValue('scope', value)}
      />
      {scope === 'whole' ? <Note text={t('wholeNote')} /> : <CreditLines form={form} bill={bill} />}
      <FormField control={form.control} name="reason" label={t('reason')} hint={t('reasonHint')} />
    </ConfirmSheet>
  );
}

function CreditLines({ form, bill }: { form: Form; bill: SaleBill }) {
  const t = useTranslations('sales.credit');
  const issue = useFormIssue();
  const lines = useWatch({ control: form.control, name: 'lines' });
  const errors = form.formState.errors.lines;
  const names = new Map(bill.items.map((item) => [item.id, item.name]));
  return (
    <Stack gap={2}>
      {lines.map((line, index) => {
        const name = names.get(line.billItemId) ?? '';
        return (
          <Row key={line.billItemId} gap={3}>
            <View style={styles.name}>
              <Txt weight="medium">{name}</Txt>
              <Txt size="sm" tone="inkMuted">{`${t('billed')} ${line.max}`}</Txt>
            </View>
            <QuantityStepper
              name={name}
              min={0}
              max={line.max}
              value={Number(line.quantity)}
              onChange={(quantity) => form.setValue(`lines.${index}.quantity`, String(quantity))}
            />
          </Row>
        );
      })}
      {errors ? (
        <Txt size="sm" tone="danger">
          {issue(errors.root?.message ?? errors.message)}
        </Txt>
      ) : null}
    </Stack>
  );
}

function useCreditForm(bill: SaleBill, onDone: () => void) {
  const t = useTranslations('sales.credit');
  const credit = useIssueCreditNote();
  const { onSuccess, onError } = useMutationFeedback();
  const [clientId] = useState(newClientId);
  const form = useForm<CreditNoteValues, unknown, CreditNoteOutput>({
    resolver: zodResolver(creditNoteSchema),
    defaultValues: toCreditNoteValues(bill),
  });
  const submit = form.handleSubmit((values) =>
    credit.mutate(
      { id: bill.id, body: toCreditNote(values, clientId) },
      {
        onSuccess: (note) => {
          onSuccess(t('done', { number: note.number }));
          onDone();
        },
        onError,
      },
    ),
  );
  return { form, submit, isPending: credit.isPending };
}

const styles = StyleSheet.create({ name: { flex: 1 } });
