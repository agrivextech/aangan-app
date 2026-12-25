import {
  BadgeCheck,
  BedDouble,
  Brush,
  Wrench,
  Boxes,
  CalendarDays,
  ChartColumn,
  ChefHat,
  ClipboardList,
  Clock,
  LayoutGrid,
  Printer,
  FileChartColumn,
  QrCode,
  ScrollText,
  ShoppingBag,
  Truck,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';

export type NavLabel =
  | 'today'
  | 'tables'
  | 'orders'
  | 'kitchen'
  | 'takeaway'
  | 'delivery'
  | 'bookings'
  | 'drawer'
  | 'stock'
  | 'qr-payments'
  | 'reports'
  | 'bills'
  | 'front-desk'
  | 'housekeeping'
  | 'repairs'
  | 'approvals'
  | 'attendance'
  | 'printer';

export interface NavItem {
  href: `/${NavLabel}`;
  label: NavLabel;
  icon: LucideIcon;
  /** What the role needs to see the section at all. Everyone sees one without it. */
  permission?: string;
  /** Only in branches that collect with an automatic QR. */
  needsQr?: boolean;
  /** Has a tab of its own where the hotel is all there is; under "More" elsewhere. */
  isHotelTab?: boolean;
}

const HOTEL_ITEMS: NavItem[] = [
  {
    href: '/front-desk',
    label: 'front-desk',
    icon: BedDouble,
    permission: 'hotel.view',
    isHotelTab: true,
  },
  {
    href: '/housekeeping',
    label: 'housekeeping',
    icon: Brush,
    permission: 'hotel.housekeeping',
    isHotelTab: true,
  },
];

/** Sections with a tab of their own; "More" always comes last. */
export const TAB_ITEMS: NavItem[] = [
  { href: '/today', label: 'today', icon: ChartColumn, permission: 'report.view' },
  { href: '/tables', label: 'tables', icon: LayoutGrid, permission: 'order.take' },
  { href: '/orders', label: 'orders', icon: ClipboardList, permission: 'order.take' },
  { href: '/kitchen', label: 'kitchen', icon: ChefHat, permission: 'kitchen.view' },
  ...HOTEL_ITEMS,
];

/** Sections opened from "More". */
export const MORE_ITEMS: NavItem[] = [
  { href: '/reports', label: 'reports', icon: FileChartColumn, permission: 'report.view' },
  { href: '/approvals', label: 'approvals', icon: BadgeCheck, permission: 'spend.approve' },
  ...HOTEL_ITEMS,
  {
    href: '/repairs',
    label: 'repairs',
    icon: Wrench,
    permission: 'hotel.housekeeping',
  },
  { href: '/attendance', label: 'attendance', icon: Clock },
  { href: '/takeaway', label: 'takeaway', icon: ShoppingBag, permission: 'order.take' },
  { href: '/delivery', label: 'delivery', icon: Truck, permission: 'order.take' },
  { href: '/bookings', label: 'bookings', icon: CalendarDays, permission: 'reservation.manage' },
  { href: '/drawer', label: 'drawer', icon: Wallet, permission: 'cash.manage' },
  { href: '/bills', label: 'bills', icon: ScrollText, permission: 'bill.create' },
  {
    href: '/qr-payments',
    label: 'qr-payments',
    icon: QrCode,
    permission: 'payment.take',
    needsQr: true,
  },
  { href: '/stock', label: 'stock', icon: Boxes, permission: 'stock.shelf' },
  { href: '/printer', label: 'printer', icon: Printer, permission: 'order.take' },
];
