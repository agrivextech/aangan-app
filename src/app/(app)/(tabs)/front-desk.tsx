import { useHotelFrame } from '@/components/layout/use-hotel-frame';
import { DeskScreen } from '@/features/hotel';

export default function DeskRoute() {
  return <DeskScreen frame={useHotelFrame()} />;
}
