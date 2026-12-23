import { useState } from 'react';
import { FlatList } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { EmptyState } from '@/components/ui/empty-state';
import { Row } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useQrPaymentsToday, useQrStatsToday } from '../api/use-qr-payments';
import type { QrStatus } from '../types';
import { QrRow } from './qr-row';

const FILTERS = ['SUCCESS', 'INITIATED', 'NEEDS_REVIEW'] as const satisfies QrStatus[];

/** Today's QR payments at this branch, kept current while the screen is open. */
export function QrPaymentsScreen() {
  const t = useTranslations('qrPayments.list');
  const [status, setStatus] = useState<QrStatus | null>(null);
  return (
    <Screen title={t('title')} backTo="/more">
      <Row style={{ paddingTop: space(3) }}>
        <StatusFilter value={status} onChange={setStatus} />
      </Row>
      <Received />
      <QrList status={status} />
    </Screen>
  );
}

interface StatusFilterProps {
  value: QrStatus | null;
  onChange: (status: QrStatus | null) => void;
}

function StatusFilter({ value, onChange }: StatusFilterProps) {
  const t = useTranslations('qrPayments.list.filter');
  const count = useQrStatsToday().data?.reviewCount ?? 0;
  const labelOf = (filter: (typeof FILTERS)[number]) =>
    filter === 'NEEDS_REVIEW' && count ? t('reviewCount', { count }) : t(filter);
  return (
    <ChipGroup<QrStatus | null>
      label={t('label')}
      chips={[
        { id: null, label: t('all') },
        ...FILTERS.map((filter) => ({ id: filter, label: labelOf(filter) })),
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

function Received() {
  const t = useTranslations('qrPayments.list');
  const { data } = useQrStatsToday();
  if (!data) return null;
  return (
    <Row justify="space-between" style={{ paddingHorizontal: space(4), paddingTop: space(3) }}>
      <Txt tone="inkMuted">{t('received', { count: data.receivedCount })}</Txt>
      <Amount paisa={data.received} size="lg" weight="semibold" />
    </Row>
  );
}

function QrList({ status }: { status: QrStatus | null }) {
  const t = useTranslations('qrPayments.list');
  const query = useQrPaymentsToday(status);
  return (
    <QueryView query={query}>
      {({ pages }) => (
        <FlatList
          data={pages.flatMap((page) => page.data)}
          keyExtractor={(qr) => qr.id}
          renderItem={({ item }) => <QrRow qr={item} />}
          contentContainerStyle={{ gap: space(2.5), padding: space(4) }}
          ListEmptyComponent={
            status ? (
              <EmptyState title={t('noMatch')} />
            ) : (
              <EmptyState title={t('empty')} description={t('emptyHint')} />
            )
          }
          ListFooterComponent={
            query.hasNextPage ? (
              <Button
                variant="secondary"
                label={t('more')}
                isLoading={query.isFetchingNextPage}
                onPress={() => void query.fetchNextPage()}
              />
            ) : undefined
          }
        />
      )}
    </QueryView>
  );
}
