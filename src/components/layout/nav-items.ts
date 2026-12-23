import {
  Boxes,
  CalendarDays,
  ChartColumn,
  ChefHat,
  ClipboardList,
  LayoutGrid,
  QrCode,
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
  | 'qr-payments';

export interface NavItem {
  href: `/${NavLabel}`;
  label: NavLabel;
  icon: LucideIcon;
  /** What the role needs to see the section at all. */
  permission: string;
  /** Only in branches that collect with an automatic QR. */
  needsQr?: boolean;
}

/** Sections with a tab of their own; "More" always comes last. */
export const TAB_ITEMS: NavItem[] = [
  { href: '/today', label: 'today', icon: ChartColumn, permission: 'report.view' },
  { href: '/tables', label: 'tables', icon: LayoutGrid, permission: 'order.take' },
  { href: '/orders', label: 'orders', icon: ClipboardList, permission: 'order.take' },
  { href: '/kitchen', label: 'kitchen', icon: ChefHat, permission: 'kitchen.view' },
];

/** Sections opened from "More". */
export const MORE_ITEMS: NavItem[] = [
  { href: '/takeaway', label: 'takeaway', icon: ShoppingBag, permission: 'order.take' },
  { href: '/delivery', label: 'delivery', icon: Truck, permission: 'order.take' },
  { href: '/bookings', label: 'bookings', icon: CalendarDays, permission: 'reservation.manage' },
  { href: '/drawer', label: 'drawer', icon: Wallet, permission: 'cash.manage' },
  {
    href: '/qr-payments',
    label: 'qr-payments',
    icon: QrCode,
    permission: 'payment.take',
    needsQr: true,
  },
  { href: '/stock', label: 'stock', icon: Boxes, permission: 'stock.shelf' },
];
