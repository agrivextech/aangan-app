import { usePathname, useRouter } from 'expo-router';
import { useEffect, type ReactElement } from 'react';
import { useTranslations } from 'use-intl';
import { toast } from '@/components/ui/toast-store';
import { useHasPart } from '@/features/auth';
import { partOf } from './nav-items';

/** Goes home from a screen whose part was switched off, or that an old alert still opens. */
export function useLeaveHidden() {
  const t = useTranslations('shell');
  const router = useRouter();
  const part = partOf(usePathname());
  const hasPart = useHasPart();
  const isHidden = !!part && !hasPart(part);
  useEffect(() => {
    if (!isHidden) return;
    toast.error(t('partOff'));
    router.replace('/');
  }, [isHidden, router, t]);
}

export interface PartGateProps {
  route: { name: string };
  children: ReactElement;
}

/** Around every screen, so one whose part is off never starts. */
export function PartGate({ route, children }: PartGateProps) {
  const part = partOf(`/${route.name}`);
  const hasPart = useHasPart();
  return !part || hasPart(part) ? children : null;
}

export const partGate = (props: PartGateProps) => <PartGate {...props} />;
