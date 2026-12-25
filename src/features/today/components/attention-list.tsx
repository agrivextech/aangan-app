import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { Dot } from '@/components/ui/dot';
import { ListRow } from '@/components/ui/list-row';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { useGuestRequests } from '@/features/guest-requests';
import {
  useFeedbackAttention,
  useStayAttention,
  useStockAttention,
  useSupplierAttention,
} from '../api/use-attention';

/** What wants a decision today: guest orders, stock to buy, bills to pay, unhappy guests. */
export function AttentionList() {
  const t = useTranslations('today.attention');
  const router = useRouter();
  const stock = useStockAttention().data;
  const unpaid = useSupplierAttention().data?.unpaidBills ?? 0;
  const unhappy = useFeedbackAttention().data?.open ?? 0;
  const waiting = useGuestRequests().filter((request) => 'order' in request).length;
  const asked = useStayAttention();
  const out = stock?.outOfStock ?? 0;
  const low = stock?.lowStock ?? 0;
  const rows = [
    { key: 'approve', count: waiting, tone: 'brand', open: () => router.navigate('/tables') },
    { key: 'requests', count: asked, tone: 'brand', open: () => router.navigate('/front-desk') },
    { key: 'out', count: out, tone: 'danger' },
    { key: 'low', count: low, tone: 'warning' },
    { key: 'unpaid', count: unpaid, tone: 'warning' },
    { key: 'unhappy', count: unhappy, tone: 'danger' },
  ] as const;
  const shown = rows.filter((row) => row.count > 0);
  return (
    <Panel>
      <PanelHeader title={t('title')} description={t(shown.length ? 'about' : 'clear')} />
      {shown.map(({ key, count, tone, ...row }) => (
        <ListRow
          key={key}
          title={t(key, { count })}
          leading={<Dot tone={tone} />}
          onPress={'open' in row ? row.open : undefined}
        />
      ))}
    </Panel>
  );
}
