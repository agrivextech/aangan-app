import { useTranslations } from 'use-intl';
import type { Kot } from '../types';

/** Where the food goes: the table, the counter or the partner who will collect it. */
export function useTicketPlace(): (kot: Kot) => string {
  const t = useTranslations('kitchen.place');
  return (kot) => {
    if (kot.orderType === 'DINE_IN') {
      return kot.tables.length ? kot.tables.join(', ') : t('dineIn');
    }
    if (kot.orderType === 'DELIVERY') return kot.partner ?? t('delivery');
    return t('takeaway');
  };
}
