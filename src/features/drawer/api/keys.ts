export const drawerKeys = {
  all: () => ['drawer'] as const,
  current: () => ['drawer', 'current'] as const,
  categories: () => ['drawer', 'expense-categories'] as const,
  cashMethod: () => ['drawer', 'cash-method'] as const,
  voucherMethods: () => ['drawer', 'voucher-methods'] as const,
};
