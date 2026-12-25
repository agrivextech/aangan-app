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
  'hotel.cleaning': '/housekeeping',
  'hotel.room_ready': '/front-desk',
  'hotel.repair': '/repairs',
  'hotel.request': '/front-desk',
  'hotel.web_booking': '/front-desk',
  'hotel.channel_booking': '/front-desk',
  'report.daily': '/today',
};

/** Where tapping an alert outside the app should land. */
export const alertPath = (type: unknown): string => PATHS[String(type)] ?? '/alerts';
