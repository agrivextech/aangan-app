import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { Note } from '@/components/ui/note';
import { Row, Stack } from '@/components/ui/stack';
import { StatGrid, StatTile } from '@/components/ui/stat-tile';
import { PanelColumns } from '@/components/ui/panel-columns';
import { Txt } from '@/components/ui/txt';
import { formatMoney } from '@/lib/format/money';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useMarginsReport, useProfitReport } from '../api/use-profit';
import type { ReportRange } from '../lib/range';
import { type StatementLine, statementOf } from '../lib/statement';
import type { DishMargin, ProfitLoss } from '../types';
import { ReportPanel } from './report-panel';

/** A kitchen usually aims for food cost near a third of sales; above that is worth a look. */
const HIGH_FOOD_COST_BP = 3_500;
const share = (bp: number) => `${(bp / 100).toFixed(1)}%`;

/** Did the days make money, and which dishes made it. */
export function ProfitReport({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.profit');
  const { data: report } = useProfitReport(range);
  const { data: dishes } = useMarginsReport(range);
  return (
    <>
      <ProfitStats report={report} />
      {report?.uncostedSales ? (
        <Note tone="warning" text={t('uncosted', { amount: formatMoney(report.uncostedSales) })} />
      ) : null}
      <PanelColumns>
        <ReportPanel
          title={t('statement.title')}
          about={t('statement.about')}
          rows={report && statementOf(report)}
        >
          {(lines) => (
            <Stack gap={2} pad={4}>
              {lines.map((line) => (
                <StatementRow key={line.label ?? line.key} line={line} />
              ))}
            </Stack>
          )}
        </ReportPanel>
        <ReportPanel title={t('dishes.title')} about={t('dishes.about')} rows={dishes}>
          {(rows) =>
            rows.map((dish) => <MarginRow key={dish.menuItemId ?? dish.name} dish={dish} />)
          }
        </ReportPanel>
      </PanelColumns>
    </>
  );
}

function ProfitStats({ report }: { report: ProfitLoss | undefined }) {
  const t = useTranslations('reports.profit.stats');
  const foodCostBp = report?.netSales
    ? Math.round((report.stockUsed * 10_000) / report.netSales)
    : 0;
  return (
    <StatGrid>
      <StatTile
        label={t('netProfit')}
        value={report && formatMoney(report.netProfit)}
        badge={report && report.netProfit < 0 ? <Badge tone="danger" label={t('loss')} /> : null}
        detail={report && t('margin', { margin: share(report.netMarginBp) })}
      />
      <StatTile
        label={t('foodCost')}
        value={report && share(foodCostBp)}
        badge={foodCostBp > HIGH_FOOD_COST_BP ? <Badge tone="warning" label={t('high')} /> : null}
        detail={report && t('foodCostAbout', { amount: formatMoney(report.stockUsed) })}
      />
    </StatGrid>
  );
}

function StatementRow({ line }: { line: StatementLine }) {
  const t = useTranslations('reports.profit.statement.lines');
  const colors = useColors();
  const weight = line.isTotal ? 'semibold' : 'regular';
  return (
    <Row
      gap={3}
      justify="space-between"
      style={line.isTotal ? [styles.total, { borderColor: colors.line }] : undefined}
    >
      <Txt weight={weight} tone={line.isTotal ? 'ink' : 'inkMuted'} style={styles.name}>
        {line.key === 'expense' ? line.label : t(line.key)}
      </Txt>
      <Txt isNumeric weight={weight} tone={line.isTotal && line.amount < 0 ? 'danger' : 'ink'}>
        {formatMoney(line.amount)}
      </Txt>
    </Row>
  );
}

/** With no recipe at all, the cost is unknown rather than nothing. */
const isUnknown = (dish: DishMargin) => !dish.isCosted && dish.cost === 0;

function MarginRow({ dish }: { dish: DishMargin }) {
  const t = useTranslations('reports.profit.dishes');
  const colors = useColors();
  const facts = [`${t('sold')} ${dish.quantity}`, `${t('sales')} ${formatMoney(dish.sales)}`];
  if (!isUnknown(dish)) facts.push(`${t('foodCost')} ${share(dish.foodCostBp)}`);
  return (
    <Row gap={3} style={[styles.dish, { borderColor: colors.line }]}>
      <Stack isGrowing>
        <Txt weight="medium">{dish.name}</Txt>
        <Txt size="sm" tone="inkMuted">
          {facts.join(', ')}
        </Txt>
      </Stack>
      <View>
        {isUnknown(dish) ? (
          <Badge label={t('noRecipe')} />
        ) : (
          <Txt isNumeric weight="medium" tone={dish.profit < 0 ? 'danger' : 'ink'}>
            {formatMoney(dish.profit)}
          </Txt>
        )}
      </View>
    </Row>
  );
}

const styles = StyleSheet.create({
  name: { flex: 1 },
  total: { borderTopWidth: 1, paddingTop: space(2) },
  dish: { borderBottomWidth: 1, paddingHorizontal: space(4), paddingVertical: space(3) },
});
