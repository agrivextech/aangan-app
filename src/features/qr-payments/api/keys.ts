import type { QrStatus } from '../types';

export const qrKeys = {
  all: () => ['qr-payments'] as const,
  one: (id: string | undefined) => ['qr-payments', 'one', id] as const,
  today: (status: QrStatus | null) => ['qr-payments', 'today', status] as const,
  stats: () => ['qr-payments', 'stats'] as const,
  // Outside 'qr-payments' on purpose: a live update must not start a QR again.
  start: (clientId: string) => ['qr-start', clientId] as const,
  methods: () => ['qr-methods'] as const,
};
