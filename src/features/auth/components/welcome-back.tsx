import { Fingerprint } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useErrorMessage } from '@/i18n/use-error-message';
import { useResume } from '../api/use-shift';
import type { KeptPerson } from '../lib/kept-login';

interface WelcomeBackProps {
  person: KeptPerson;
  onPassword: () => void;
}

/** Waits for a tap before asking: right after ending a shift nobody wants to be let back in. */
export function WelcomeBack({ person, onPassword }: WelcomeBackProps) {
  const t = useTranslations('app.shift');
  const errorMessage = useErrorMessage();
  const resume = useResume();
  const problem = resume.error
    ? errorMessage(resume.error)
    : resume.data === 'cancelled' && t('cancelled');
  return (
    <Stack gap={4}>
      <Stack gap={1}>
        <Txt size="xl" weight="semibold" accessibilityRole="header">
          {t('welcome', { name: person.name })}
        </Txt>
        <Txt tone="inkMuted">{t('welcomeHint', { business: person.business })}</Txt>
      </Stack>
      {problem ? (
        <Txt tone="danger" accessibilityLiveRegion="polite">
          {problem}
        </Txt>
      ) : null}
      <Button
        size="lg"
        icon={Fingerprint}
        label={t('open')}
        isLoading={resume.isPending}
        onPress={() => resume.mutate(t('openPrompt', { name: person.name }))}
      />
      <Button variant="ghost" label={t('password')} onPress={onPassword} />
    </Stack>
  );
}
