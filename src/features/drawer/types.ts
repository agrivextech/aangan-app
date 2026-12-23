import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type Drawer = Schemas['CashSessionDto'];
export type DrawerMovement = Schemas['SessionMovementDto'];
export type MoveType = Schemas['CashMovementDto']['type'];
export type ExpenseCategory = Schemas['ExpenseCategoryDto'];
export type Voucher = Schemas['VoucherDto'];
