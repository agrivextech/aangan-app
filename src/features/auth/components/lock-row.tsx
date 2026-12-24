import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { usePreferences } from '@/lib/storage/preferences';
import { confirmOwner, hasPhoneLock } from '../lib/phone-lock';

/** Turning the lock off takes the same fingerprint that opens it. */
export function LockRow() {
  const t = useTranslations('app.lock');
  const { hasLock, set } = usePreferences();
  // Asked again on every visit: a screen lock can be added in the phone's settings meanwhile.
  const { data: canLock = false } = useQuery({
    queryKey: ['phone-lock'],
    queryFn: hasPhoneLock,
    networkMode: 'always',
    staleTime: 0,
    gcTime: 0,
  });
  const change = async (next: boolean) => {
    if (await confirmOwner(t(next ? 'turnOn' : 'turnOff'))) set({ hasLock: next });
  };
  return (
    <CheckRow
      label={t('setting')}
      detail={t(canLock ? 'settingHint' : 'noPhoneLock')}
      isChecked={canLock && hasLock}
      isDisabled={!canLock}
      onChange={(next) => void change(next)}
    />
  );
}
