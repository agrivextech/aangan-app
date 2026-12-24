import { useMutation, useQueryClient } from '@tanstack/react-query';
import { publicApi } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { readDeviceTokens, saveDeviceToken } from '@/lib/auth/device-tokens';
import { endSession, readRefreshToken, saveSession } from '@/lib/auth/session';
import { markSignedIn } from '@/lib/auth/session-state';
import { forgetPhone } from '@/features/notifications';
import { emptyOutbox } from '@/lib/offline/outbox';
import { forgetKeptLogin } from '../lib/kept-login';
import type { ForgotValues, SignInValues } from '../schemas/sign-in.schema';

export interface SignInBody extends SignInValues {
  businessId?: string;
  code?: string;
  trustDevice?: boolean;
}

export function useSignIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: SignInBody) => {
      const deviceTokens = await readDeviceTokens();
      return unwrap(await publicApi.POST('/v1/auth/login', { body: { ...body, deviceTokens } }));
    },
    onSuccess: async (tokens) => {
      queryClient.clear();
      if (tokens.deviceToken) await saveDeviceToken(tokens.deviceToken);
      await saveSession(tokens);
      await forgetKeptLogin();
      markSignedIn();
    },
  });
}

/** Tells the API to drop the session, then forgets it here even when offline. */
export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await forgetPhone().catch(() => undefined);
      const refreshToken = await readRefreshToken();
      if (refreshToken) await publicApi.POST('/v1/auth/logout', { body: { refreshToken } });
    },
    onSettled: async () => {
      await emptyOutbox();
      await forgetKeptLogin();
      await endSession();
      queryClient.clear();
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (body: ForgotValues) =>
      unwrap(await publicApi.POST('/v1/auth/password/forgot', { body })),
  });
}
