/** One choice per kind of work; the API groups its alerts the same way. */
export const ALERT_TOPICS = [
  'tables',
  'food',
  'kitchen',
  'online',
  'hotel',
  'money',
  'stock',
  'other',
] as const;
export type AlertTopic = (typeof ALERT_TOPICS)[number];
export type AlertChoices = Partial<Record<AlertTopic, boolean>>;
type Can = (permission: string) => boolean;

/** Who hears about each topic: anyone holding one of these. */
const HEARD_WITH: Record<AlertTopic, readonly string[]> = {
  tables: ['order.edit'],
  food: ['order.view'],
  kitchen: ['kitchen.view'],
  online: ['order.edit', 'reservation.edit'],
  hotel: ['booking.edit', 'housekeeping.view', 'repair.edit', 'connection.edit', 'night_audit.run'],
  money: [
    'spend.approve',
    'cash.manage',
    'expense.add',
    'payment.refund',
    'bill.cancel',
    'cheque.edit',
    'tax_setup.edit',
  ],
  stock: [
    'stock.edit',
    'stock.shelf',
    'stock_count.approve',
    'transfer.edit',
    'waste.add',
    'purchase.edit',
  ],
  other: ['report.view', 'bill.create'],
};

export const topicsFor = (can: Can): AlertTopic[] =>
  ALERT_TOPICS.filter((topic) => HEARD_WITH[topic].some(can));

/**
 * Everything is on until turned off, except kitchen tickets for people who also take
 * orders: a cashier or owner would hear every order in the house.
 */
export function isTopicOn(topic: AlertTopic, choices: AlertChoices, can: Can): boolean {
  return choices[topic] ?? (topic !== 'kitchen' || !can('order.add'));
}

/** Alerts someone is waiting on right now, so an open app says them out loud. */
const URGENT = {
  'table.call': 'tables',
  'table.bill': 'tables',
  'order.guest': 'tables',
  'kot.ready': 'food',
  'kot.new': 'kitchen',
  'order.online': 'online',
  'reservation.online': 'online',
  'hotel.cleaning': 'hotel',
  'hotel.room_ready': 'hotel',
  'hotel.repair': 'hotel',
  'hotel.request': 'hotel',
} as const satisfies Record<string, AlertTopic>;
export type UrgentType = keyof typeof URGENT;

export const isUrgent = (type: string): type is UrgentType => Object.hasOwn(URGENT, type);
export const urgentTopic = (type: UrgentType): AlertTopic => URGENT[type];
