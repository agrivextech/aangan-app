import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { MoneyInput } from '@/components/ui/money-input';
import { Note } from '@/components/ui/note';
import { QuickPicks } from '@/components/ui/quick-picks';
import { Row, Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { formatMoney } from '@/lib/format/money';
import { toRupeesInput } from '@/lib/format/money-input';
import { space } from '@/theme/tokens';
import type { EntryIssue, PaymentEntry } from '../../hooks/use-payment-entry';
import {
  changeOf,
  collected,
  needsReference,
  quickCash,
  takesReference,
  takesTip,
} from '../../lib/tenders';

interface EntryProps {
  entry: PaymentEntry;
}

/** The error text when the entry has this problem. */
function useIssueText(entry: PaymentEntry) {
  const t = useTranslations('billing.pay.issues');
  return (issue: NonNullable<EntryIssue>) => (entry.issue === issue ? t(issue) : undefined);
}

export function AmountEntry({ entry }: EntryProps) {
  const type = entry.method?.type;
  const issueText = useIssueText(entry);
  const customerNeeded = issueText('customerNeeded');
  if (!type) return null;
  return (
    <Stack gap={4}>
      <Amounts entry={entry} />
      {type === 'CASH' ? <CashReceived entry={entry} /> : null}
      {takesReference(type) && !entry.isQr ? (
        <ReferenceField entry={entry} isNeeded={needsReference(type)} />
      ) : null}
      {customerNeeded ? <Note tone="warning" text={customerNeeded} /> : null}
    </Stack>
  );
}

function Amounts({ entry }: EntryProps) {
  const t = useTranslations('billing.pay');
  const tooMuch = useIssueText(entry)('tooMuch');
  return (
    <Row gap={3} align="flex-start">
      <Field label={t('amount')} error={tooMuch} style={{ flex: 1 }}>
        <MoneyInput
          accessibilityLabel={t('amount')}
          isInvalid={!!tooMuch}
          value={entry.amountText}
          onChangeText={entry.setAmountText}
        />
      </Field>
      {entry.method && takesTip(entry.method.type) ? (
        <Field label={t('tip')} isOptional style={{ flex: 1 }}>
          <MoneyInput
            accessibilityLabel={t('tip')}
            value={entry.tipText}
            onChangeText={entry.setTipText}
          />
        </Field>
      ) : null}
    </Row>
  );
}

function ReferenceField({ entry, isNeeded }: EntryProps & { isNeeded: boolean }) {
  const t = useTranslations('billing.pay');
  return (
    <TextField
      label={t(isNeeded ? 'voucherCode' : 'reference')}
      isOptional={!isNeeded}
      error={useIssueText(entry)('referenceNeeded')}
      maxLength={100}
      value={entry.reference}
      onChange={entry.setReference}
      input={{ autoCapitalize: 'characters', autoCorrect: false }}
    />
  );
}

function CashReceived({ entry }: EntryProps) {
  const t = useTranslations('billing.pay');
  const cashShort = useIssueText(entry)('cashShort');
  const toCollect = entry.current ? collected(entry.current) : entry.amount;
  const picks = quickCash(toCollect).map((paisa) => ({
    value: toRupeesInput(paisa),
    label: formatMoney(paisa, { whole: paisa % 100 === 0 }),
  }));
  return (
    <Stack gap={2}>
      <Field label={t('received')} error={cashShort}>
        <MoneyInput
          accessibilityLabel={t('received')}
          isInvalid={!!cashShort}
          placeholder={toRupeesInput(toCollect)}
          value={entry.receivedText}
          onChangeText={entry.setReceivedText}
        />
      </Field>
      <QuickPicks picks={picks} onPick={entry.setReceivedText} />
      <Change entry={entry} />
    </Stack>
  );
}

/** What to hand back, and one tap for the guest who says to keep it. */
function Change({ entry }: EntryProps) {
  const t = useTranslations('billing.pay');
  const change = entry.current ? changeOf(entry.current) : 0;
  if (!change) return null;
  const keep = () => entry.setTipText(toRupeesInput((entry.current?.tip ?? 0) + change));
  return (
    <Row gap={2} justify="space-between" isWrapped style={{ paddingTop: space(1) }}>
      <Txt size="lg" weight="semibold" tone="success">
        {t('change', { amount: formatMoney(change) })}
      </Txt>
      <Button variant="ghost" size="sm" label={t('keepAsTip')} onPress={keep} />
    </Row>
  );
}
