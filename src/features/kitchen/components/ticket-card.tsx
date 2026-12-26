import { IfCan, useCan } from '@/features/auth';
import { CheckCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { WantedTime } from '@/components/ui/wanted-time';
import { useMinutesSince } from '@/hooks/use-minutes-since';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import type { ColorName } from '@/theme/colors';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useBumpTicket, useLineStatus } from '../api/use-kitchen-actions';
import { useTicketPlace } from '../hooks/use-ticket-place';
import { byCourse, ticketAge, type TicketAge } from '../lib/ticket';
import type { KitchenLineStatus, Kot } from '../types';
import { TicketLine } from './ticket-line';

/** The top edge is the one loud thing: readable from the stove, across the kitchen. */
const AGE_EDGES: Record<TicketAge, ColorName> = {
  fresh: 'lineStrong',
  slow: 'marigold',
  late: 'danger',
};
const AGE_TONES: Record<TicketAge, ColorName> = { fresh: 'ink', slow: 'warning', late: 'danger' };

export function TicketCard({ kot }: { kot: Kot }) {
  const t = useTranslations('kitchen.ticket');
  const colors = useColors();
  const minutes = useMinutesSince(kot.createdAt);
  const age = ticketAge(minutes);
  return (
    <View
      accessibilityLabel={t('label', { number: kot.number })}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.line },
        { borderTopColor: colors[AGE_EDGES[age]] },
      ]}
    >
      <TicketHeading kot={kot} minutes={minutes} age={age} />
      {kot.orderNote ? (
        <View style={[styles.note, { backgroundColor: colors.warningTint }]}>
          <Txt weight="medium" tone="warning">
            {kot.orderNote}
          </Txt>
        </View>
      ) : null}
      <TicketLines kot={kot} />
      <IfCan right="kitchen.edit">
        <BumpButton kot={kot} />
      </IfCan>
    </View>
  );
}

interface TicketHeadingProps {
  kot: Kot;
  minutes: number;
  age: TicketAge;
}

function TicketHeading({ kot, minutes, age }: TicketHeadingProps) {
  const t = useTranslations('kitchen.ticket');
  const place = useTicketPlace();
  const facts = [t('order', { number: kot.orderNumber }), t('kot', { number: kot.number })];
  if (kot.printCount > 1) facts.push(t('reprinted'));
  return (
    <Row gap={3} align="flex-start" style={styles.heading}>
      <Stack isGrowing>
        <Txt size="lg" weight="semibold">
          {place(kot)}
        </Txt>
        <Txt size="sm" tone="inkMuted">
          {facts.join(', ')}
        </Txt>
        <WantedTime at={kot.wantedFor} />
      </Stack>
      <Stack align="flex-end">
        <Txt size="lg" weight="semibold" tone={AGE_TONES[age]} isNumeric>
          {`${minutes} ${t('min')}`}
        </Txt>
        {age === 'late' ? (
          <Txt size="sm" weight="medium" tone="danger">
            {t('late')}
          </Txt>
        ) : null}
      </Stack>
    </Row>
  );
}

function TicketLines({ kot }: { kot: Kot }) {
  const t = useTranslations('kitchen.ticket');
  const courses = byCourse(kot.items);
  const step = useLineStep();
  const canStep = useCan()('kitchen.edit');
  return courses.map(({ course, lines }) => (
    <View key={course}>
      {courses.length > 1 ? (
        <Txt size="sm" weight="medium" tone="inkMuted" style={styles.course}>
          {t('course', { course })}
        </Txt>
      ) : null}
      {lines.map((line) => (
        <TicketLine
          key={line.id}
          line={line}
          isBusy={step.busyId === line.id}
          onStep={canStep ? (status) => step.run(line.id, status) : undefined}
        />
      ))}
    </View>
  ));
}

/** One dish at a time per row, so a double tap cannot skip a step. */
function useLineStep() {
  const lineStatus = useLineStatus();
  const { onError } = useMutationFeedback();
  const [busyId, setBusyId] = useState<string | null>(null);
  const run = (id: string, status: KitchenLineStatus) => {
    setBusyId(id);
    lineStatus.mutate({ id, status }, { onError, onSettled: () => setBusyId(null) });
  };
  return { busyId, run };
}

function BumpButton({ kot }: { kot: Kot }) {
  const t = useTranslations('kitchen.ticket');
  const bump = useBumpTicket();
  const { run } = useMutationFeedback();
  return (
    <View style={styles.bump}>
      <Button
        size="lg"
        icon={CheckCheck}
        label={t('bump')}
        isLoading={bump.isPending}
        onPress={() => void run(bump.mutateAsync(kot.id), t('bumped', { number: kot.number }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderTopWidth: 5, borderRadius: radius.md, overflow: 'hidden' },
  heading: { padding: space(3.5) },
  note: { paddingHorizontal: space(3.5), paddingVertical: space(2) },
  course: { paddingHorizontal: space(3.5), paddingTop: space(2) },
  bump: { padding: space(3.5) },
});
