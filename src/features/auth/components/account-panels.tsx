import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { CheckRow } from '@/components/ui/check-row';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Field } from '@/components/ui/field';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { Stack } from '@/components/ui/stack';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useOutbox } from '@/lib/offline/use-outbox';
import { usePreferences } from '@/lib/storage/preferences';
import { useSwitchBranch } from '../api/use-account';
import { useMe } from '../api/use-me';
import { useSignOut } from '../api/use-sign-in';
import { useRoleName } from '../lib/use-role-name';
import { LanguagePick } from './language-pick';
import { PasswordSheet } from './password-sheet';
import { ProfileSheet } from './profile-sheet';

const THEMES = ['system', 'day', 'night'] as const;

/** The signed-in person, how this phone looks and sounds, and the way out. */
export function AccountPanels() {
  return (
    <>
      <PersonPanel />
      <PhonePanel />
      <SignOut />
    </>
  );
}

function PersonPanel() {
  const t = useTranslations('app.account');
  const roleName = useRoleName();
  const { data: me } = useMe();
  const [sheet, setSheet] = useState<'profile' | 'password' | null>(null);
  if (!me) return null;
  return (
    <Panel>
      <ListRow
        title={me.name}
        detail={`${roleName(me.role)}, ${me.business.name}`}
        onPress={() => setSheet('profile')}
      />
      <ListRow title={t('password')} isLast onPress={() => setSheet('password')} />
      {me.branches.length > 1 ? <BranchPick /> : null}
      <ProfileSheet
        key={me.name}
        me={me}
        isOpen={sheet === 'profile'}
        onClose={() => setSheet(null)}
      />
      <PasswordSheet isOpen={sheet === 'password'} onClose={() => setSheet(null)} />
    </Panel>
  );
}

function BranchPick() {
  const t = useTranslations('app.account');
  const { data: me } = useMe();
  const switchBranch = useSwitchBranch();
  const feedback = useMutationFeedback();
  if (!me) return null;
  const onChange = (id: string) => {
    const name = me.branches.find((branch) => branch.id === id)?.name ?? '';
    void feedback.run(switchBranch.mutateAsync(id), t('switched', { name }));
  };
  return (
    <Stack pad={4}>
      <Field label={t('branch')} hint={t('branchHint')}>
        <Select
          label={t('branch')}
          value={me.branch.id}
          options={me.branches.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={onChange}
        />
      </Field>
    </Stack>
  );
}

function PhonePanel() {
  const t = useTranslations('app.account');
  const { theme, hasSound, set } = usePreferences();
  return (
    <Panel>
      <Stack gap={4} pad={4}>
        <Field label={t('language')}>
          <LanguagePick />
        </Field>
        <Field label={t('theme')}>
          <Segmented
            label={t('theme')}
            value={theme}
            options={THEMES.map((value) => ({ value, label: t(`themes.${value}`) }))}
            onChange={(next) => set({ theme: next })}
          />
        </Field>
        <CheckRow
          label={t('sound')}
          detail={t('soundHint')}
          isChecked={hasSound}
          onChange={(next) => set({ hasSound: next })}
        />
      </Stack>
    </Panel>
  );
}

function SignOut() {
  const t = useTranslations('app.account');
  const [isAsking, setIsAsking] = useState(false);
  const signOut = useSignOut();
  const { waiting } = useOutbox();
  const orders = waiting.filter((item) => item.kind === 'order.fire').length;
  return (
    <>
      <Button variant="secondary" label={t('signOut')} onPress={() => setIsAsking(true)} />
      <ConfirmSheet
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
        title={t('signOutTitle')}
        description={orders ? t('signOutWaiting', { count: orders }) : t('signOutHint')}
        confirmLabel={t('signOut')}
        isDanger={orders > 0}
        isPending={signOut.isPending}
        onConfirm={() => signOut.mutate()}
      />
    </>
  );
}
