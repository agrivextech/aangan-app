import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { CheckRow } from '@/components/ui/check-row';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Section } from '@/components/ui/section';
import { Select } from '@/components/ui/select';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { usePhoneRules, useSaveRules, type PhoneRules } from '../api/use-phones';
import { CafePlace } from './cafe-place';
import { CafeWifis } from './cafe-wifis';

/** Smaller than this and a phone indoors is often read as outside. */
const DISTANCES = [50, 100, 200, 500];

/** How a branch knows a phone is there. Done standing in the café. */
export function SetupScreen() {
  const t = useTranslations('attendance.setup');
  const query = usePhoneRules();
  return (
    <Screen title={t('title')} backTo="/attendance">
      <QueryView query={query}>
        {(rules) => (
          <ScrollBody gap={5}>
            <Txt tone="inkMuted">{t('intro')}</Txt>
            <CafePlace place={rules.place} />
            <CafeWifis wifis={rules.wifis} />
            <Rules rules={rules} />
          </ScrollBody>
        )}
      </QueryView>
    </Screen>
  );
}

function Rules({ rules }: { rules: PhoneRules }) {
  const t = useTranslations('attendance.setup');
  const { run } = useMutationFeedback();
  const save = useSaveRules();
  const { isOn, radiusMeters, needsWifi } = rules;
  const change = (next: Partial<PhoneRules>) => {
    const body = { isOn, radiusMeters, needsWifi, ...next };
    void run(save.mutateAsync(body), t('saved'));
  };
  return (
    <Section title={t('rules')}>
      <Stack gap={2}>
        <CheckRow
          label={t('on')}
          detail={t('onHint')}
          isChecked={isOn}
          isDisabled={save.isPending}
          onChange={(next) => change({ isOn: next })}
        />
        <CheckRow
          label={t('needsWifi')}
          detail={t('needsWifiHint')}
          isChecked={needsWifi}
          isDisabled={save.isPending}
          onChange={(next) => change({ needsWifi: next })}
        />
        {needsWifi ? null : (
          <Distance meters={radiusMeters} onChange={(meters) => change({ radiusMeters: meters })} />
        )}
      </Stack>
    </Section>
  );
}

function Distance({ meters, onChange }: { meters: number; onChange: (meters: number) => void }) {
  const t = useTranslations('attendance.setup');
  // The back office can save any number, so that one stays on the list.
  const choices = [...new Set([...DISTANCES, meters])].sort((a, b) => a - b);
  return (
    <Select
      label={t('radius')}
      value={String(meters)}
      options={choices.map((one) => ({ value: String(one), label: t('within', { meters: one }) }))}
      onChange={(value) => onChange(Number(value))}
    />
  );
}
