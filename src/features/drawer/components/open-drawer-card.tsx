import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { QuickPicks } from '@/components/ui/quick-picks';
import { Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { formatMoney } from '@/lib/format/money';
import { parseRupees, toRupeesInput } from '@/lib/format/money-input';
import { useOpenDrawer } from '../api/use-drawer';
import { MAX_PAISA } from '../lib/limits';
import { MoneyField } from './money-field';

/** Floats most counters start the day with, in paisa. */
const USUAL_FLOATS = [200_000, 500_000, 1_000_000].map((paisa) => ({
  value: toRupeesInput(paisa),
  label: formatMoney(paisa, { whole: true }),
}));

/** No drawer is open yet: count the float and start the shift. */
export function OpenDrawerCard() {
  const t = useTranslations('drawer.open');
  const open = useOpenDrawer();
  const { run } = useMutationFeedback();
  const [floatText, setFloatText] = useState('');
  const [note, setNote] = useState('');
  const float = parseRupees(floatText);
  const submit = () => {
    const body = { openingFloat: float ?? 0, note: note.trim() || undefined };
    void run(open.mutateAsync(body), t('opened'));
  };
  return (
    <Panel>
      <PanelHeader title={t('title')} description={t('description')} />
      <Stack gap={4} pad={4}>
        <MoneyField
          label={t('float')}
          hint={t('floatHint')}
          value={floatText}
          onChange={setFloatText}
        />
        <QuickPicks picks={USUAL_FLOATS} onPick={setFloatText} />
        <TextField label={t('note')} isOptional value={note} onChange={setNote} />
        <Button
          size="lg"
          label={t('submit')}
          isDisabled={float === null || float > MAX_PAISA}
          isLoading={open.isPending}
          onPress={submit}
        />
      </Stack>
    </Panel>
  );
}
