import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { CheckRow } from '@/components/ui/check-row';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';
import { TimeField } from '@/components/ui/time-field';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import type { components } from '@/lib/api/schema';
import { minuteToTime, timeToMinute } from '@/lib/format/clock';
import { useSaveDailySummary, useSendSummary, type DailySummary } from '../api/use-daily-summary';

interface SummarySheetProps {
  saved: components['schemas']['DailySummaryDto'];
  isOpen: boolean;
  onClose: () => void;
}

const NOON = 12 * 60;

function useChange(choice: DailySummary) {
  const t = useTranslations('dailySummary');
  const { run } = useMutationFeedback();
  const save = useSaveDailySummary();
  const change = (next: Partial<DailySummary>) =>
    void run(save.mutateAsync({ ...choice, ...next }), t('saved'));
  return { change, isSaving: save.isPending };
}

/** Each choice is saved as it is made. */
export function SummarySheet({ saved, isOpen, onClose }: SummarySheetProps) {
  const t = useTranslations('dailySummary');
  const { canMail, ...choice } = saved;
  const { change, isSaving } = useChange(choice);
  return (
    <Sheet title={t('title')} description={t('hint')} isOpen={isOpen} onClose={onClose}>
      <Stack gap={3}>
        <CheckRow
          label={t('isOn')}
          isChecked={choice.isOn}
          isDisabled={isSaving}
          onChange={(next) => change({ isOn: next })}
        />
        {choice.isOn ? (
          <>
            <TimeField
              label={t('time')}
              value={minuteToTime(choice.sendsAtMinute)}
              onChange={(time) => change({ sendsAtMinute: timeToMinute(time) })}
            />
            <Txt size="sm" tone="inkMuted">
              {t(choice.sendsAtMinute < NOON ? 'dayBefore' : 'sameDay')}
            </Txt>
            {canMail ? (
              <CheckRow
                label={t('isMailed')}
                isChecked={choice.isMailed}
                isDisabled={isSaving}
                onChange={(next) => change({ isMailed: next })}
              />
            ) : null}
            <SendNow />
          </>
        ) : null}
      </Stack>
    </Sheet>
  );
}

function SendNow() {
  const t = useTranslations('dailySummary');
  const { run } = useMutationFeedback();
  const send = useSendSummary();
  return (
    <Button
      variant="secondary"
      size="lg"
      label={t('sendNow')}
      isLoading={send.isPending}
      onPress={() => void run(send.mutateAsync(), t('sent'))}
    />
  );
}
