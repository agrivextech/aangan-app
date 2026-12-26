import { useTranslations } from 'use-intl';

const SYSTEM_ROLES = [
  'owner',
  'manager',
  'accountant',
  'cashier',
  'front_desk',
  'waiter',
  'kitchen',
  'housekeeping',
  'rider',
] as const;
type SystemRole = (typeof SYSTEM_ROLES)[number];

const isSystemRole = (name: string): name is SystemRole =>
  (SYSTEM_ROLES as readonly string[]).includes(name);

/** Built-in roles are stored as plain keys like "cashier"; show them in the reader's language. */
export function useRoleName(): (name: string) => string {
  const t = useTranslations('auth.roles');
  return (name) => (isSystemRole(name) ? t(name) : name);
}
