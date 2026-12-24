import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { Section } from '@/components/ui/section';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import {
  useApprovePhone,
  useRemovePhone,
  useStaffPhones,
  type StaffPhone,
} from '../api/use-phones';

/** Phones someone wants to clock in with that are new for them. */
export function WaitingPhones() {
  const t = useTranslations('attendance.phones');
  const { data } = useStaffPhones(true);
  const waiting = data?.filter((phone) => !phone.isApproved) ?? [];
  if (!waiting.length) return null;
  return (
    <Section title={t('title')} hint={t('hint')}>
      <Panel>
        {waiting.map((phone, index) => (
          <WaitingPhone key={phone.id} phone={phone} isLast={index === waiting.length - 1} />
        ))}
      </Panel>
    </Section>
  );
}

function WaitingPhone({ phone, isLast }: { phone: StaffPhone; isLast: boolean }) {
  const t = useTranslations('attendance.phones');
  const colors = useColors();
  const { run } = useMutationFeedback();
  const [approve, refuse] = [useApprovePhone(), useRemovePhone()];
  const { id, staff, name, sharedWith } = phone;
  return (
    <Stack gap={3} style={[styles.phone, { borderColor: colors.line }, isLast && styles.last]}>
      <Stack gap={0.5}>
        <Txt weight="medium">{staff}</Txt>
        <Txt size="sm" tone="inkMuted">
          {name}
        </Txt>
        {sharedWith ? (
          <Txt size="sm" tone="danger">
            {t('sharedWith', { name: sharedWith })}
          </Txt>
        ) : null}
      </Stack>
      <Row gap={2}>
        <Button
          isWide
          variant="secondary"
          label={t('refuse')}
          accessibilityLabel={t('refuseOne', { name: staff })}
          isLoading={refuse.isPending}
          onPress={() => void run(refuse.mutateAsync(id), t('refused'))}
        />
        <Button
          isWide
          label={t('approve')}
          accessibilityLabel={t('approveOne', { name: staff })}
          isLoading={approve.isPending}
          onPress={() => void run(approve.mutateAsync(id), t('approved', { name: staff }))}
        />
      </Row>
    </Stack>
  );
}

const styles = StyleSheet.create({
  phone: { padding: space(4), borderBottomWidth: 1 },
  last: { borderBottomWidth: 0 },
});
