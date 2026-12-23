import type { ReportRange } from '../lib/range';

export const reportKeys = {
  all: () => ['reports'] as const,
  report: (name: string, range?: ReportRange) => ['reports', name, range] as const,
};
