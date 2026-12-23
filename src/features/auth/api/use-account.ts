import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, publicApi } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { readRefreshToken, saveSession } from '@/lib/auth/session';
import type { NewPasswordValues, ProfileValues } from '../schemas/sign-in.schema';
import { ME_QUERY_KEY } from './use-me';

export function useSaveProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: ProfileValues) => unwrap(await api.PATCH('/v1/auth/me', { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (values: NewPasswordValues) => {
      const refreshToken = (await readRefreshToken()) ?? '';
      return unwrap(
        await api.POST('/v1/auth/password/change', { body: { ...values, refreshToken } }),
      );
    },
  });
}

/** Moves this session to another branch; everything on screen belongs to the old one. */
export function useSwitchBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (branchId: string) => {
      const refreshToken = (await readRefreshToken()) ?? '';
      const tokens = unwrap(
        await publicApi.POST('/v1/auth/switch-branch', { body: { refreshToken, branchId } }),
      );
      await saveSession(tokens);
    },
    onSuccess: () => queryClient.resetQueries(),
  });
}
