import { useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { Stack } from '@/components/ui/stack';
import { useCan } from '@/features/auth';
import { formatMoney } from '@/lib/format/money';
import type { Drawer } from '../types';

/** Right after the count. Only managers see how it compared, so cashiers can't tune counts. */
export function ClosedCard({ drawer, onDone }: { drawer: Drawer; onDone: () => void }) {
  const t = useTranslations('drawer.closed');
  const can = useCan();
  const counted = t('counted', { amount: formatMoney(drawer.countedCash ?? 0) });
  return (
    <Panel>
      <PanelHeader title={t('title')} description={counted} />
      <Stack gap={4} pad={4}>
        {can('report.view') && drawer.difference !== null ? (
          <Result paisa={drawer.difference} />
        ) : null}
        <Button variant="secondary" size="lg" label={t('openNext')} onPress={onDone} />
      </Stack>
    </Panel>
  );
}

function Result({ paisa }: { paisa: number }) {
  const t = useTranslations('drawer.closed');
  const amount = formatMoney(Math.abs(paisa));
  if (paisa === 0) return <Badge tone="success" label={t('balanced')} />;
  return paisa > 0 ? (
    <Badge tone="warning" label={t('over', { amount })} />
  ) : (
    <Badge tone="danger" label={t('short', { amount })} />
  );
}
