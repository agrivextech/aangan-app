const PATHS: Record<string, string> = {
  'table.call': '/tables',
  'table.bill': '/tables',
  'order.guest': '/tables',
  'order.online': '/orders',
  'kot.ready': '/orders',
  'kot.new': '/kitchen',
  'reservation.online': '/bookings',
  'cash.difference': '/drawer',
  'approval.waiting': '/approvals',
  'attendance.new_phone': '/attendance',
  'qr_payment.review': '/qr-payments',
  'report.daily': '/today',
};

/** Where tapping an alert outside the app should land. */
export const alertPath = (type: unknown): string => PATHS[String(type)] ?? '/alerts';
