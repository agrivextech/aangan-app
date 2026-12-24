import { StyleSheet } from 'react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useApprove, type Approval } from '../api/use-approvals';

const kindKey = ({ kind, amount }: Approval) =>
  kind === 'DRAWER' ? (amount < 0 ? 'SHORT' : 'OVER') : kind;

export function ApprovalCard({ approval }: { approval: Approval }) {
  const t = useTranslations('approvals');
  const format = useFormatter();
  const colors = useColors();
  const asked = format.dateTime(new Date(approval.createdAt), {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  return (
    <Stack
      gap={2}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}
    >
      <Row gap={3} justify="space-between">
        <Txt size="md" weight="semibold">
          {t(`kinds.${kindKey(approval)}`)}
        </Txt>
        <Amount paisa={Math.abs(approval.amount)} size="md" weight="semibold" />
      </Row>
      <Row gap={3} justify="space-between">
        <Stack isGrowing gap={1}>
          <Txt>{approval.detail}</Txt>
          <Txt size="sm" tone="inkMuted">
            {[approval.requestedBy, asked].filter(Boolean).join(', ')}
          </Txt>
        </Stack>
        <ApproveButton approval={approval} />
      </Row>
    </Stack>
  );
}

function ApproveButton({ approval: { id, detail } }: { approval: Approval }) {
  const t = useTranslations('approvals');
  const approve = useApprove();
  const { onSuccess, onError } = useMutationFeedback();
  return (
    <Button
      label={t('approve')}
      accessibilityLabel={t('approveOne', { detail })}
      isLoading={approve.isPending}
      onPress={() =>
        approve.mutate(id, { onSuccess: () => onSuccess(t('approved', { detail })), onError })
      }
    />
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, borderWidth: 1, borderRadius: radius.md, padding: space(3.5) },
});
