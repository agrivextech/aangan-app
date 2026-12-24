import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

export type Approval = components['schemas']['ApprovalDto'];

/** The oldest first; the rest move up as these are approved. */
const PAGE_SIZE = 50;

export const approvalKeys = { all: () => ['approvals'] as const };

export function useWaitingApprovals() {
  return useQuery({
    queryKey: approvalKeys.all(),
    queryFn: async () =>
      unwrap(await api.GET('/v1/approvals', { params: { query: { limit: PAGE_SIZE } } })),
  });
}

export function useApprove() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/approvals/{id}/approve', { params: { path: { id } }, body: {} })),
    // Someone else may have been first, so a refusal reads the list again too.
    onSettled: () => queryClient.invalidateQueries({ queryKey: approvalKeys.all() }),
  });
}
