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
import type { ModuleCode } from '@/lib/modules';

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
  /** Hidden once this part is switched off. Bills and the printer have none: they always stay. */
  part?: ModuleCode;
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
    part: 'FRONT_DESK',
    permission: 'hotel.view',
    isHotelTab: true,
  },
  {
    href: '/housekeeping',
    label: 'housekeeping',
    icon: Brush,
    part: 'HOUSEKEEPING',
    permission: 'hotel.housekeeping',
    isHotelTab: true,
  },
];

/** Sections with a tab of their own; "More" always comes last. */
export const TAB_ITEMS: NavItem[] = [
  { href: '/today', label: 'today', icon: ChartColumn, part: 'REPORTS', permission: 'report.view' },
  { href: '/tables', label: 'tables', icon: LayoutGrid, part: 'TABLES', permission: 'order.take' },
  {
    href: '/orders',
    label: 'orders',
    icon: ClipboardList,
    part: 'ORDERS',
    permission: 'order.take',
  },
  {
    href: '/kitchen',
    label: 'kitchen',
    icon: ChefHat,
    part: 'KITCHEN',
    permission: 'kitchen.view',
  },
  ...HOTEL_ITEMS,
];

/** Sections opened from "More". */
export const MORE_ITEMS: NavItem[] = [
  {
    href: '/reports',
    label: 'reports',
    icon: FileChartColumn,
    part: 'REPORTS',
    permission: 'report.view',
  },
  {
    href: '/approvals',
    label: 'approvals',
    icon: BadgeCheck,
    part: 'APPROVALS',
    permission: 'spend.approve',
  },
  ...HOTEL_ITEMS,
  {
    href: '/repairs',
    label: 'repairs',
    icon: Wrench,
    part: 'REPAIRS',
    permission: 'hotel.housekeeping',
  },
  { href: '/attendance', label: 'attendance', icon: Clock, part: 'ATTENDANCE' },
  {
    href: '/takeaway',
    label: 'takeaway',
    icon: ShoppingBag,
    part: 'TAKEAWAY',
    permission: 'order.take',
  },
  { href: '/delivery', label: 'delivery', icon: Truck, part: 'DELIVERY', permission: 'order.take' },
  {
    href: '/bookings',
    label: 'bookings',
    icon: CalendarDays,
    part: 'RESERVATIONS',
    permission: 'reservation.manage',
  },
  {
    href: '/drawer',
    label: 'drawer',
    icon: Wallet,
    part: 'CASH_DRAWER',
    permission: 'cash.manage',
  },
  { href: '/bills', label: 'bills', icon: ScrollText, permission: 'bill.create' },
  {
    href: '/qr-payments',
    label: 'qr-payments',
    icon: QrCode,
    part: 'QR_PAYMENTS',
    permission: 'payment.take',
    needsQr: true,
  },
  { href: '/stock', label: 'stock', icon: Boxes, part: 'STOCK', permission: 'stock.shelf' },
  { href: '/printer', label: 'printer', icon: Printer, permission: 'order.take' },
];

const ALL_ITEMS = [...TAB_ITEMS, ...MORE_ITEMS];

/** The part a screen belongs to, also for the ones opened from a section. */
export const partOf = (pathname: string): ModuleCode | undefined =>
  pathname === '/attendance-setup'
    ? 'ATTENDANCE'
    : ALL_ITEMS.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.part;
