/** The alert kinds the API raises; anything else shows as a plain alert. */
export const NOTICE_KINDS = [
  'stock.low',
  'stock.expiring',
  'stock.counted',
  'stock.requested',
  'stock.request_sent',
  'stock.request_declined',
  'purchase.price_rise',
  'cash.difference',
  'bill.offline_mismatch',
  'cbms.failed',
  'print.failed',
  'feedback.low',
  'order.online',
  'reservation.online',
  'expense.due',
  'cheque.due',
  'qr_payment.review',
  'account.new_device',
  'approval.waiting',
  'attendance.new_phone',
  'staff.document_ending',
  'report.daily',
  'support.reply',
  'support.visit',
  'account.closing',
  'account.status',
  'hotel.cleaning',
  'hotel.room_ready',
  'hotel.repair',
  'hotel.audit_due',
  'hotel.channel_booking',
  'hotel.overbooked',
  'hotel.channel_problem',
  'hotel.web_booking',
  'hotel.request',
  'hotel.connector_failed',
] as const;

/** The message key for an alert's kind label. */
export function noticeKindKey(type: string): string {
  return (NOTICE_KINDS as readonly string[]).includes(type) ? type.replace('.', '_') : 'other';
}
