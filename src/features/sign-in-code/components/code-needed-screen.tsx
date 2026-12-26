import { useQueryClient } from '@tanstack/react-query';
import { KeyRound } from 'lucide-react-native';
import { Linking } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { PasswordInput } from '@/components/ui/password-input';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Stack } from '@/components/ui/stack';
import { toast } from '@/components/ui/toast-store';
import { Txt } from '@/components/ui/txt';
import { SignOut } from '@/features/auth';
import { refreshAccessToken } from '@/lib/auth/session';
import { useConfirmCode, useStartCode } from '../api/use-sign-in-code';
import { OneFieldStep } from './one-field-step';

/** The business asks for a sign-in code, so nothing opens before there is one. */
export function CodeNeededScreen({ businessName }: { businessName: string }) {
  const t = useTranslations('signInCode');
  const start = useStartCode();
  const confirm = useConfirmCode();
  if (confirm.data)
    return (
      <Screen title={t('needed.title')}>
        <ScrollBody gap={5}>
          <BackupCodes codes={confirm.data.codes} />
        </ScrollBody>
      </Screen>
    );
  return (
    <Screen title={t('needed.title')}>
      <ScrollBody gap={5}>
        {start.data ? (
          <>
            <AppKey uri={start.data.uri} secret={start.data.secret} />
            <CodeStep confirm={confirm} />
          </>
        ) : (
          <PasswordStep businessName={businessName} start={start} />
        )}
        <SignOut />
      </ScrollBody>
    </Screen>
  );
}

interface PasswordStepProps {
  businessName: string;
  start: ReturnType<typeof useStartCode>;
}

function PasswordStep({ businessName, start }: PasswordStepProps) {
  const t = useTranslations('signInCode');
  return (
    <Stack gap={4}>
      <Txt>{t('needed.about', { business: businessName })}</Txt>
      <Txt tone="inkMuted">{t('offHint')}</Txt>
      <OneFieldStep
        as={PasswordInput}
        label={t('password')}
        submitLabel={t('next')}
        error={start.error}
        isPending={start.isPending}
        onSubmit={start.mutate}
      />
    </Stack>
  );
}

function CodeStep({ confirm }: { confirm: ReturnType<typeof useConfirmCode> }) {
  const t = useTranslations('signInCode');
  return (
    <OneFieldStep
      label={t('code')}
      hint={t('codeHint')}
      submitLabel={t('turnOn')}
      error={confirm.error}
      isPending={confirm.isPending}
      onSubmit={confirm.mutate}
      input={{ inputMode: 'numeric', autoComplete: 'one-time-code' }}
    />
  );
}

/** The authenticator is on this same phone, so there is nothing to scan. */
function AppKey({ uri, secret }: { uri: string; secret: string }) {
  const t = useTranslations('signInCode');
  const open = () => Linking.openURL(uri).catch(() => toast.error(t('noApp')));
  return (
    <Stack gap={3}>
      <Txt>{t('addHere')}</Txt>
      <Button
        variant="secondary"
        icon={KeyRound}
        label={t('openApp')}
        onPress={() => void open()}
      />
      <Panel>
        <Stack pad={4} gap={1}>
          <Txt size="sm" tone="inkMuted">
            {t('manual')}
          </Txt>
          <Txt selectable weight="semibold" isNumeric>
            {secret}
          </Txt>
        </Stack>
      </Panel>
    </Stack>
  );
}

function BackupCodes({ codes }: { codes: string[] }) {
  const t = useTranslations('signInCode');
  const client = useQueryClient();
  // The key this phone holds was made without a code; a new one opens the rest.
  const go = async () => {
    await refreshAccessToken();
    await client.invalidateQueries();
  };
  return (
    <Stack gap={4}>
      <Txt weight="semibold">{t('backupTitle')}</Txt>
      <Txt tone="inkMuted">{t('backupAbout')}</Txt>
      <Panel>
        <Stack pad={4} gap={2}>
          {codes.map((code) => (
            <Txt key={code} selectable size="md" isNumeric>
              {code}
            </Txt>
          ))}
        </Stack>
      </Panel>
      <Button size="lg" label={t('kept')} onPress={() => void go()} />
    </Stack>
  );
}
