import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

export function useStartCode() {
  return useMutation({
    mutationFn: async (password: string) =>
      unwrap(await api.POST('/v1/auth/code/start', { body: { password } })),
  });
}

export function useConfirmCode() {
  return useMutation({
    mutationFn: async (code: string) =>
      unwrap(await api.POST('/v1/auth/code/confirm', { body: { code } })),
  });
}
