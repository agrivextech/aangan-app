import { useTranslations } from 'use-intl';
import type { SaleBill } from '../types';

/** Where the order was served: its tables when dine-in, otherwise takeaway or delivery. */
export function useOrderPlace(): (bill: SaleBill) => string {
  const t = useTranslations('sales.place');
  return (bill) =>
    bill.orderType === 'DINE_IN' && bill.tables.length
      ? t('tables', { tables: bill.tables.join(', ') })
      : t(bill.orderType);
}
