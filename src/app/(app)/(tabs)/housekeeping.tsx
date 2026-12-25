import { useHotelFrame } from '@/components/layout/use-hotel-frame';
import { CleaningScreen } from '@/features/hotel';

export default function CleaningRoute() {
  return <CleaningScreen frame={useHotelFrame()} />;
}
