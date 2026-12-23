import type { UseQueryResult } from '@tanstack/react-query';
import { RotateCcw } from 'lucide-react-native';
import { FlatList, StyleSheet } from 'react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useLocalName } from '@/i18n/use-local-name';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useRecallTicket } from '../api/use-kitchen-actions';
import { useTicketPlace } from '../hooks/use-ticket-place';
import { minutesTaken } from '../lib/ticket';
import type { Kot } from '../types';

/** Today's bumped tickets, so a dish sent out by mistake can come back to the line. */
export function DoneList({ query }: { query: UseQueryResult<Kot[]> }) {
  const t = useTranslations('kitchen.done');
  return (
    <QueryView query={query}>
      {(tickets) => (
        <FlatList
          data={tickets}
          keyExtractor={(kot) => kot.id}
          renderItem={({ item }) => <DoneCard kot={item} />}
          ListEmptyComponent={<EmptyState title={t('emptyTitle')} description={t('emptyHint')} />}
          contentContainerStyle={{
            gap: space(2.5),
            paddingHorizontal: space(4),
            paddingBottom: space(4),
          }}
        />
      )}
    </QueryView>
  );
}

function DoneCard({ kot }: { kot: Kot }) {
  const t = useTranslations('kitchen.done');
  const format = useFormatter();
  const localName = useLocalName();
  const colors = useColors();
  const place = useTicketPlace();
  const recall = useRecallTicket();
  const { run } = useMutationFeedback();
  const dishes = kot.items
    .filter((line) => line.status !== 'CANCELLED')
    .map((line) => t('dish', { quantity: line.quantity, name: localName(line) }));
  return (
    <Row
      gap={3}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}
    >
      <Stack isGrowing gap={0.5}>
        <Txt size="md" weight="semibold">
          {place(kot)}
        </Txt>
        <DoneTimes kot={kot} />
        <Txt>{format.list(dishes)}</Txt>
      </Stack>
      <Button
        variant="secondary"
        icon={RotateCcw}
        label={t('recall')}
        isLoading={recall.isPending}
        onPress={() => void run(recall.mutateAsync(kot.id), t('recalled', { number: kot.number }))}
      />
    </Row>
  );
}

function DoneTimes({ kot }: { kot: Kot }) {
  const t = useTranslations('kitchen.done');
  const format = useFormatter();
  const taken = minutesTaken(kot);
  const facts = [t('kot', { number: kot.number })];
  if (kot.bumpedAt) {
    const at = new Date(kot.bumpedAt);
    const time = format.dateTime(at, { hour: 'numeric', minute: '2-digit' });
    facts.push(t('readyAt', { time }));
  }
  if (taken !== null) facts.push(t('took', { minutes: taken }));
  return (
    <Txt size="sm" tone="inkMuted">
      {facts.join(', ')}
    </Txt>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, padding: space(3.5) },
});
