import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { formatMoney } from '@/lib/format/money';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useStaffReport } from '../api/use-sales-reports';
import type { ReportRange } from '../lib/range';
import type { StaffSales } from '../types';
import { ReportPanel } from './report-panel';

/** What each person rang up, served, gave away and voided. */
export function StaffReport({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.staff');
  const { data } = useStaffReport(range);
  return (
    <ReportPanel title={t('title')} about={t('about')} rows={data}>
      {(rows) => rows.map((person) => <PersonRow key={person.userId} person={person} />)}
    </ReportPanel>
  );
}

const counted = (count: number, paisa: number) =>
  count ? `${count}, ${formatMoney(paisa)}` : undefined;

function PersonRow({ person }: { person: StaffSales }) {
  const t = useTranslations('reports.staff');
  const colors = useColors();
  const facts = [
    [t('bills'), counted(person.billsIssued, person.billedAmount)],
    [t('served'), counted(person.ordersServed, person.servedAmount)],
    [t('guests'), person.guestsServed || undefined],
    [t('tips'), person.tips ? formatMoney(person.tips) : undefined],
    [t('discounts'), counted(person.discountsGiven, person.discountAmount)],
    [t('voids'), counted(person.itemsVoided, person.voidedAmount)],
  ] as const;
  return (
    <Stack gap={1} style={[styles.person, { borderColor: colors.line }]}>
      <Txt size="md" weight="semibold">
        {person.name}
      </Txt>
      {facts.map(([label, value]) =>
        value ? (
          <Row key={label} gap={3} justify="space-between">
            <Txt tone="inkMuted">{label}</Txt>
            <Txt isNumeric>{value}</Txt>
          </Row>
        ) : null,
      )}
    </Stack>
  );
}

const styles = StyleSheet.create({
  person: { borderBottomWidth: 1, padding: space(4) },
});
