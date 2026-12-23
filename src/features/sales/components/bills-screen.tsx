import { useRouter } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { FlatList } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipGroup } from '@/components/ui/chip-group';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchBox } from '@/components/ui/search-box';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { presetRange, RangePicker } from '@/features/reports';
import { formatMoney } from '@/lib/format/money';
import { space } from '@/theme/tokens';
import { useBillStats, useSalesBills } from '../api/use-sales-bills';
import { useOrderPlace } from '../hooks/use-order-place';
import { useStamp } from '../hooks/use-stamp';
import type { BillQuery, PaymentStatus, SaleBill } from '../types';
import { BillStatus } from './bill-status';

const STATES = ['UNPAID', 'PARTIAL', 'PAID'] as const satisfies PaymentStatus[];

/** Every bill printed in the chosen days, to look one up, print a copy or take it back. */
export function BillsScreen() {
  const t = useTranslations('sales');
  const [range, setRange] = useState(() => presetRange('today'));
  const [search, setSearch] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const wanted = useDeferredValue(search.trim());
  const query = {
    ...range,
    search: wanted || undefined,
    paymentStatus: paymentStatus ?? undefined,
  };
  return (
    <Screen title={t('title')} backTo="/more">
      <Stack gap={3} style={{ paddingVertical: space(3) }}>
        <Stack gap={2} style={{ paddingHorizontal: space(4) }}>
          <RangePicker range={range} onChange={setRange} />
          <SearchBox
            label={t('list.search')}
            placeholder={t('list.search')}
            value={search}
            onChange={setSearch}
          />
        </Stack>
        <ChipGroup<PaymentStatus | null>
          label={t('list.state')}
          chips={[
            { id: null, label: t('list.allStates') },
            ...STATES.map((id) => ({ id, label: t(`status.${id}`) })),
          ]}
          value={paymentStatus}
          onChange={setPaymentStatus}
        />
        <Totals from={range.from} to={range.to} />
      </Stack>
      <BillList query={query} />
    </Screen>
  );
}

function Totals({ from, to }: { from: string; to: string }) {
  const t = useTranslations('sales.stats');
  const { data } = useBillStats(from, to);
  if (!data) return null;
  return (
    <Row justify="space-between" gap={3} style={{ paddingHorizontal: space(4) }}>
      <Txt tone="inkMuted">
        {t('sales')} <Txt weight="semibold">{formatMoney(data.sales)}</Txt>
      </Txt>
      {data.unpaid ? (
        <Txt tone="inkMuted">
          {t('unpaid')}{' '}
          <Txt weight="semibold" tone="danger">
            {formatMoney(data.unpaid)}
          </Txt>
        </Txt>
      ) : null}
    </Row>
  );
}

function BillList({ query }: { query: BillQuery }) {
  const t = useTranslations('sales.list');
  const bills = useSalesBills(query);
  const isNarrowed = !!(query.search || query.paymentStatus);
  return (
    <QueryView query={bills}>
      {({ pages }) => (
        <FlatList
          data={pages.flatMap((page) => page.data)}
          keyExtractor={(bill) => bill.id}
          renderItem={({ item }) => <BillCard bill={item} />}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            gap: space(2.5),
            paddingHorizontal: space(4),
            paddingBottom: space(4),
          }}
          ListEmptyComponent={
            isNarrowed ? (
              <EmptyState title={t('noMatchTitle')} />
            ) : (
              <EmptyState title={t('emptyTitle')} description={t('emptyDescription')} />
            )
          }
          ListFooterComponent={
            bills.hasNextPage ? (
              <Button
                variant="secondary"
                label={t('more')}
                isLoading={bills.isFetchingNextPage}
                onPress={() => void bills.fetchNextPage()}
              />
            ) : undefined
          }
        />
      )}
    </QueryView>
  );
}

function BillCard({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales');
  const router = useRouter();
  const place = useOrderPlace();
  const stamp = useStamp();
  return (
    <Card
      label={t('bill.title', { number: bill.number })}
      onPress={() => router.push(`/bills/${bill.id}`)}
    >
      <Row justify="space-between" gap={3}>
        <Txt size="md" weight="semibold">
          {bill.number}
        </Txt>
        <Amount paisa={bill.total} size="md" weight="semibold" />
      </Row>
      <Row justify="space-between" gap={3}>
        <Stack isGrowing>
          <Txt>{[bill.buyerName ?? t('list.walkIn'), place(bill)].join(', ')}</Txt>
          <Txt size="sm" tone="inkMuted">
            {stamp(bill.issuedAt)}
          </Txt>
          {bill.creditedTotal ? (
            <Txt size="sm" tone="danger">
              {t('list.creditedPart', { amount: formatMoney(bill.creditedTotal) })}
            </Txt>
          ) : null}
        </Stack>
        <BillStatus bill={bill} />
      </Row>
    </Card>
  );
}
