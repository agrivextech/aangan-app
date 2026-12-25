import { useTranslations } from 'use-intl';
import type { SaleBill } from '../types';

/** Where the order was served: its tables or hotel room, otherwise takeaway or delivery. */
export function useOrderPlace(): (bill: SaleBill) => string {
  const t = useTranslations('sales.place');
  return (bill) => {
    if (!bill.orderType) return bill.stay?.room ? t('room', { room: bill.stay.room }) : t('folio');
    return bill.orderType === 'DINE_IN' && bill.tables.length
      ? t('tables', { tables: bill.tables.join(', ') })
      : t(bill.orderType);
  };
}
