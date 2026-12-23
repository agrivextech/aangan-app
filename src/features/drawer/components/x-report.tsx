import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { Drawer } from '../types';

/** The running X report: how the expected cash is made up so far this shift. */
export function XReport({ drawer }: { drawer: Drawer }) {
  const t = useTranslations('drawer.report');
  const s = drawer.summary;
  const lines = [
    [t('openingFloat'), s.openingFloat],
    [t('cashSales'), s.cashSales],
    [t('cashTips'), s.cashTips],
    [t('cashIn'), s.cashIn],
    [t('cashRefunds'), -s.cashRefunds],
    [t('cashOut'), -s.cashOut],
    [t('cashExpenses'), -s.cashExpenses],
    [t('supplierPayments'), -s.supplierPayments],
  ] as const;
  return (
    <Panel>
      <PanelHeader title={t('title')} description={t('description')} />
      <Stack gap={2} pad={4}>
        {lines.map(([label, paisa]) => (
          <Line key={label} label={label} paisa={paisa} />
        ))}
        <Line label={t('expected')} paisa={s.expectedCash} isTotal />
        {s.byMethod.map((method) => (
          <Line key={method.paymentMethodId} label={method.name} paisa={method.amount} />
        ))}
      </Stack>
    </Panel>
  );
}

function Line({ label, paisa, isTotal }: { label: string; paisa: number; isTotal?: boolean }) {
  return (
    <Row gap={3} justify="space-between">
      <Txt weight={isTotal ? 'semibold' : 'regular'} tone={isTotal ? 'ink' : 'inkMuted'}>
        {label}
      </Txt>
      {/* Adding 0 turns a negated zero back into a plain one. */}
      <Amount
        paisa={paisa + 0}
        size={isTotal ? 'lg' : 'base'}
        weight={isTotal ? 'semibold' : 'regular'}
      />
    </Row>
  );
}
