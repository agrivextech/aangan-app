import { useMutation, useQueryClient } from '@tanstack/react-query';
import { forgetPhone } from '@/features/notifications';
import { endSession } from '@/lib/auth/session';
import { markSignedIn } from '@/lib/auth/session-state';
import { emptyOutbox } from '@/lib/offline/outbox';
import { keepLogin, resumeLogin, type KeptPerson } from '../lib/kept-login';

/** Leaves the app but keeps the sign-in, locked. Gives false when the lock was not confirmed. */
export function useEndShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ person, prompt }: { person: KeptPerson; prompt: string }) => {
      if (!(await keepLogin(person, prompt))) return false;
      await forgetPhone().catch(() => undefined);
      await emptyOutbox();
      await endSession();
      queryClient.clear();
      return true;
    },
  });
}

export function useResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resumeLogin,
    onSuccess: (result) => {
      if (result !== 'open') return;
      queryClient.clear();
      markSignedIn();
    },
  });
}
