import { useTranslations } from 'use-intl';
import { useDeliveryPartners } from '@/features/delivery';
import type { Order } from '@/features/orders';
import { tableLabel, useFloor } from '@/features/tables';

/** Who or where an order is for, in the words the floor uses. */
export function useOrderPlace(): (order: Order) => string {
  const t = useTranslations('orders');
  const { data: floor = [] } = useFloor();
  const { data: partners = [] } = useDeliveryPartners();
  return (order) => {
    if (order.type === 'DINE_IN') return tableLabel(floor, order.tableIds) || t('table');
    if (order.contactName) return order.contactName;
    if (order.type === 'TAKEAWAY') return t('takeaway');
    const partner = partners.find((p) => p.id === order.deliveryPartnerId)?.name;
    return partner ?? order.deliveryAddress ?? t('delivery');
  };
}
