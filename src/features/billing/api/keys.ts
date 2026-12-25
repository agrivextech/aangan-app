import type { components } from '@/lib/api/schema';

type PreviewBody = components['schemas']['BillPreviewDto'];

export const billKeys = {
  all: () => ['bills'] as const,
  forOrder: (orderId: string) => ['bills', 'order', orderId] as const,
  // Outside 'bills' on purpose: issuing a bill must not refetch a preview of an order now billed.
  preview: (orderId: string, body: PreviewBody) => ['bill-preview', orderId, body] as const,
  previews: (orderId: string) => ['bill-preview', orderId] as const,
  deposits: () => ['held-deposits'] as const,
  rooms: () => ['room-guests'] as const,
  methods: () => ['payment-methods'] as const,
};
